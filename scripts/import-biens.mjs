/*
 * Import des biens d'un promoteur depuis la « Fiche de démarrage » Excel (onglet « Biens »).
 *
 *   node --import ./node_modules/dotenv/config.js scripts/import-biens.mjs <fichier.xlsx> --client <email|slug> [--photos <dossier>] [--appliquer]
 *
 * - Sans --appliquer : simulation, rien n'est écrit. Affiche ce qui serait créé / mis à jour et les erreurs.
 * - Rejouable : un bien déjà importé est retrouvé par son projet + unité (sinon son titre) et mis à jour,
 *   pas dupliqué. Les biens absents du fichier ne sont jamais supprimés (ils sont listés).
 * - --photos : dossier « Photos » de la fiche, un sous-dossier par « Référence photos ».
 *   Les photos sont envoyées sur Cloudinary dans l'ordre des noms (la 01 devient la principale)
 *   et remplacent celles du bien. Sans --photos, les photos déjà en ligne sont conservées.
 *   On peut donc importer les biens maintenant et relancer plus tard avec --photos.
 */
import fs from 'node:fs'
import path from 'node:path'
import ExcelJS from 'exceljs'
import { v2 as cloudinary } from 'cloudinary'
import { prisma } from '../lib/prisma.js'
import { calculMensualite } from '../lib/calcul.js'
import { prixDecaisse } from '../lib/regime.js'
import { syncQuantiteAbonnement } from '../lib/facturationSync.js'

// ---------- Arguments ----------
const args = process.argv.slice(2)
const opt = (nom) => { const i = args.indexOf(nom); return i >= 0 ? args[i + 1] : null }
const fichier = args.find((a, i) => !a.startsWith('--') && !['--client', '--photos'].includes(args[i - 1]))
const clientRef = opt('--client')
const dossierPhotos = opt('--photos')
const appliquer = args.includes('--appliquer')

if (!fichier || !clientRef) {
  console.error('Usage : node --import ./node_modules/dotenv/config.js scripts/import-biens.mjs <fichier.xlsx> --client <email|slug> [--photos <dossier>] [--appliquer]')
  process.exit(1)
}

// ---------- Correspondances Excel -> base ----------
const REGIMES = {
  'neuf - tva 21 %': 'TVA_21',
  'neuf - tva 6 % (démolition-reconstruction)': 'TVA_6',
  "existant - droits d'enregistrement": 'ENREGISTREMENT',
}
const STATUTS = { disponible: 'ACTIF', 'sous option': 'OPTION', 'hors ligne': 'HORS_LIGNE', vendu: 'VENDU' }
const TYPES = ['Appartement', 'Maison', 'Studio', 'Villa', 'Terrain', 'Bureau', 'Commerce']
const PROVINCES = ['Anvers', 'Brabant flamand', 'Brabant wallon', 'Bruxelles', 'Flandre-Occidentale', 'Flandre-Orientale', 'Hainaut', 'Liège', 'Limbourg', 'Luxembourg', 'Namur']
const PEB = ['A+', 'A', 'B', 'C', 'D', 'E', 'F', 'G']

// En-tête de colonne (sans « * » ni « ▾ ») -> champ
const COLONNES = {
  'référence photos': 'reference',
  projet: 'projet',
  unité: 'unite',
  "titre de l'annonce": 'titre',
  'type de bien': 'type',
  description: 'description',
  'régime fiscal': 'regime',
  'prix (€)': 'prix',
  adresse: 'adresse',
  ville: 'ville',
  province: 'province',
  chambres: 'chambres',
  'salles de bain': 'sallesDeBain',
  'surface (m²)': 'surface',
  'terrasse (m²)': 'terrasse',
  'jardin (m²)': 'jardin',
  'peb - classe': 'pebClasse',
  'peb - kwh/m²/an': 'pebKwh',
  'peb - numéro': 'pebNumero',
  "url de l'annonce": 'urlClient',
  statut: 'statut',
}
const EXT_PHOTOS = ['.jpg', '.jpeg', '.png', '.webp']

const norm = (s) => String(s ?? '').replace(/[*▾]/g, '').replace(/\s+/g, ' ').trim().toLowerCase()
const texte = (v) => {
  if (v == null) return null
  if (typeof v === 'object') v = v.text ?? v.result ?? (v.richText ? v.richText.map((r) => r.text).join('') : v.hyperlink ?? '')
  const s = String(v).trim()
  return s || null
}
const nombre = (v) => {
  const s = texte(v)
  if (s == null) return null
  const n = Number(s.replace(/\s/g, '').replace(',', '.'))
  return Number.isFinite(n) ? n : NaN
}
const entier = (v) => { const n = nombre(v); return n == null || Number.isNaN(n) ? n : Math.round(n) }
const trouver = (liste, v) => (v == null ? null : liste.find((x) => x.toLowerCase() === v.toLowerCase()) ?? undefined)

// ---------- Lecture du fichier ----------
const wb = new ExcelJS.Workbook()
await wb.xlsx.readFile(fichier)
const ws = wb.worksheets.find((w) => norm(w.name) === 'biens')
if (!ws) { console.error('Onglet « Biens » introuvable dans', fichier); process.exit(1) }

const entete = {}
ws.getRow(1).eachCell((c, col) => { const champ = COLONNES[norm(texte(c.value))]; if (champ) entete[champ] = col })
for (const requis of ['reference', 'titre', 'regime', 'prix', 'statut']) {
  if (!entete[requis]) { console.error(`Colonne obligatoire absente de l'onglet Biens : ${requis}`); process.exit(1) }
}

const lignes = []
const erreurs = []
const refsVues = new Map()
for (let r = 2; r <= ws.rowCount; r++) {
  const row = ws.getRow(r)
  const v = (champ) => (entete[champ] ? row.getCell(entete[champ]).value : null)
  const brut = Object.fromEntries(Object.keys(entete).map((k) => [k, v(k)]))
  if (Object.values(brut).every((x) => texte(x) == null)) continue

  const err = []
  const reference = texte(brut.reference)
  const titre = texte(brut.titre)
  const regime = REGIMES[norm(texte(brut.regime))]
  const prix = nombre(brut.prix)
  const statut = STATUTS[norm(texte(brut.statut))]
  const type = trouver(TYPES, texte(brut.type))
  const province = trouver(PROVINCES, texte(brut.province))
  const pebClasse = trouver(PEB, texte(brut.pebClasse))

  if (!reference) err.push('référence photos vide')
  else if (/\s/.test(reference)) err.push(`référence avec un espace (« ${reference} »)`)
  else if (refsVues.has(reference)) err.push(`référence en double (déjà ligne ${refsVues.get(reference)})`)
  if (reference) refsVues.set(reference, r)
  if (!titre) err.push('titre vide')
  if (!regime) err.push(`régime fiscal inconnu (« ${texte(brut.regime) ?? ''} »)`)
  if (prix == null || Number.isNaN(prix) || prix <= 0) err.push(`prix invalide (« ${texte(brut.prix) ?? ''} »)`)
  if (!statut) err.push(`statut inconnu (« ${texte(brut.statut) ?? ''} »)`)
  if (type === undefined) err.push(`type inconnu (« ${texte(brut.type)} »)`)
  if (province === undefined) err.push(`province inconnue (« ${texte(brut.province)} »)`)
  if (pebClasse === undefined) err.push(`classe PEB inconnue (« ${texte(brut.pebClasse)} »)`)
  for (const k of ['chambres', 'sallesDeBain', 'surface', 'terrasse', 'jardin']) {
    if (Number.isNaN(nombre(brut[k]))) err.push(`${k} n'est pas un nombre (« ${texte(brut[k])} »)`)
  }
  if (err.length) { erreurs.push({ ligne: r, reference, err }); continue }

  lignes.push({
    ligne: r,
    reference,
    data: {
      titre,
      description: texte(brut.description),
      prixTotal: Math.round(prix),
      regime,
      type,
      chambres: entier(brut.chambres),
      sallesDeBain: entier(brut.sallesDeBain),
      surface: entier(brut.surface),
      terrasse: entier(brut.terrasse),
      jardin: entier(brut.jardin),
      ville: texte(brut.ville),
      province,
      adresse: texte(brut.adresse),
      projet: texte(brut.projet),
      unite: texte(brut.unite),
      pebNumero: texte(brut.pebNumero),
      pebClasse,
      pebKwh: texte(brut.pebKwh),
      urlClient: texte(brut.urlClient),
      statut,
      published: statut === 'ACTIF' || statut === 'OPTION',
    },
  })
}

// ---------- Client ----------
const client = await prisma.client.findFirst({
  where: { OR: [{ slug: clientRef }, { user: { email: clientRef.toLowerCase().trim() } }] },
  include: { user: { select: { email: true } } },
})
if (!client) { console.error('Aucun promoteur trouvé pour', clientRef); await prisma.$disconnect(); process.exit(1) }

const existants = await prisma.bien.findMany({ where: { clientId: client.id, demo: false } })
const cle = (b) => (b.projet || b.unite ? `pu:${(b.projet || '').toLowerCase()}|${(b.unite || '').toLowerCase()}` : `t:${b.titre.toLowerCase()}`)
const parCle = new Map(existants.map((b) => [cle(b), b]))

// ---------- Photos ----------
const photosParRef = new Map()
const dossiersOrphelins = []
if (dossierPhotos) {
  if (!fs.existsSync(dossierPhotos)) { console.error('Dossier photos introuvable :', dossierPhotos); process.exit(1) }
  const refs = new Set(lignes.map((l) => l.reference))
  for (const d of fs.readdirSync(dossierPhotos, { withFileTypes: true })) {
    if (!d.isDirectory()) continue
    const fichiers = fs.readdirSync(path.join(dossierPhotos, d.name))
      .filter((f) => EXT_PHOTOS.includes(path.extname(f).toLowerCase()))
      .sort((a, b) => a.localeCompare(b, 'fr', { numeric: true }))
      .slice(0, 15)
      .map((f) => path.join(dossierPhotos, d.name, f))
    if (refs.has(d.name)) photosParRef.set(d.name, fichiers)
    else dossiersOrphelins.push(d.name)
  }
  if (appliquer) {
    if (!process.env.CLOUDINARY_CLOUD_NAME) { console.error('Config Cloudinary absente du .env'); process.exit(1) }
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
    })
  }
}

// ---------- Calcul de la mensualité (mêmes paramètres que le site) ----------
const s = await prisma.settings.findUnique({ where: { id: 'default' } })
const cfg = s ? { apportPct: s.apportPct, tauxAnnuel: s.tauxAnnuel, dureeMois: s.dureeMois } : undefined

// ---------- Rapport / écriture ----------
console.log(`\nPromoteur : ${client.societe} (${client.user?.email}, /agences/${client.slug})`)
console.log(`Fichier   : ${path.basename(fichier)} — ${lignes.length + erreurs.length} ligne(s) lue(s)`)
console.log(appliquer ? 'Mode      : IMPORT\n' : 'Mode      : simulation (rien n\'est écrit, ajouter --appliquer)\n')

let crees = 0, maj = 0
const touches = new Set()
for (const l of lignes) {
  const data = { ...l.data, mensualite: calculMensualite(prixDecaisse(l.data.prixTotal, l.data.regime), cfg) }
  const existant = parCle.get(cle(data))
  const photos = photosParRef.get(l.reference)
  const etiquette = `${existant ? 'MAJ ' : 'NEUF'}  ${l.reference.padEnd(18)} ${data.statut.padEnd(10)} ${String(data.prixTotal).padStart(7)} €  ${String(data.mensualite).padStart(5)} €/mois  ${photos ? photos.length + ' photo(s)' : ''}`
  console.log(etiquette)

  if (!appliquer) { existant ? maj++ : crees++; if (existant) touches.add(existant.id); continue }

  if (photos?.length) {
    data.images = []
    for (const f of photos) {
      const res = await cloudinary.uploader.upload(f, { folder: 'buymonth', resource_type: 'image' })
      data.images.push(res.secure_url)
    }
  }
  if (existant) {
    await prisma.bien.update({ where: { id: existant.id }, data })
    touches.add(existant.id); maj++
  } else {
    const b = await prisma.bien.create({ data: { ...data, images: data.images || [], clientId: client.id } })
    parCle.set(cle(b), b); crees++
  }
}

if (erreurs.length) {
  console.log(`\n${erreurs.length} ligne(s) ignorée(s) :`)
  for (const e of erreurs) console.log(`  ligne ${e.ligne} ${e.reference || ''} : ${e.err.join(' ; ')}`)
}
const absents = existants.filter((b) => !touches.has(b.id))
if (absents.length) {
  console.log(`\n${absents.length} bien(s) déjà en ligne absent(s) du fichier (laissés tels quels) :`)
  for (const b of absents) console.log(`  ${b.projet || ''} ${b.unite || ''} — ${b.titre}`)
}
if (dossierPhotos) {
  const sansPhotos = lignes.filter((l) => !photosParRef.get(l.reference)?.length).map((l) => l.reference)
  if (sansPhotos.length) console.log(`\nSans dossier photos (${sansPhotos.length}) : ${sansPhotos.join(', ')}`)
  if (dossiersOrphelins.length) console.log(`Dossiers photos sans ligne correspondante (mis de côté) : ${dossiersOrphelins.join(', ')}`)
}

const parStatut = lignes.reduce((a, l) => ((a[l.data.statut] = (a[l.data.statut] || 0) + 1), a), {})
console.log(`\n${appliquer ? 'Fait' : 'Prévu'} : ${crees} créé(s), ${maj} mis à jour. Statuts : ${Object.entries(parStatut).map(([k, n]) => `${k} ${n}`).join(', ')}`)

if (appliquer) await syncQuantiteAbonnement(client.id)
await prisma.$disconnect()
