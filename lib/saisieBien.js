import { calculMensualiteServeur } from './settings'
import { estRegimeValide } from './regime'

// Saisie d'un bien (formulaire promoteur ou admin) : validation et champs à écrire en base.
// Partagé entre /api/biens (promoteur) et /api/admin/biens/[id] (admin BuyMonth).

const STATUTS = ['ACTIF', 'OPTION', 'HORS_LIGNE', 'VENDU']
export const normStatut = (s) => (STATUTS.includes(s) ? s : 'ACTIF')

// La visibilité publique découle du statut : seuls ACTIF et OPTION sont visibles.
export const estVisible = (statut) => statut === 'ACTIF' || statut === 'OPTION'

// Renvoie { erreur } (message déjà traduit) ou { data } prêt pour prisma.
// `existant` : le bien en base lors d'une modification (images et statut conservés si absents).
export async function lireSaisieBien(b, t, existant = null) {
  const prixTotal = parseInt(b.prixTotal, 10)
  if (!b.titre || !prixTotal || prixTotal <= 0) {
    return { erreur: t('Titre et prix valides requis.', 'Geldige titel en prijs vereist.') }
  }
  if (!estRegimeValide(b.regime)) {
    return { erreur: t("Choisissez le régime fiscal du bien (TVA 21 %, TVA 6 % ou droits d'enregistrement).", 'Kies het fiscaal regime van het pand (btw 21 %, btw 6 % of registratierechten).') }
  }
  const mensualite = await calculMensualiteServeur(prixTotal, b.regime)
  const statut = b.statut !== undefined || !existant ? normStatut(b.statut) : existant.statut

  return {
    data: {
      titre: b.titre,
      description: b.description || null,
      titreNl: b.titreNl?.trim() || null,
      descriptionNl: b.descriptionNl?.trim() || null,
      prixTotal,
      regime: b.regime,
      mensualite,
      type: b.type || null,
      chambres: b.chambres ? parseInt(b.chambres, 10) : null,
      sallesDeBain: b.sallesDeBain ? parseInt(b.sallesDeBain, 10) : null,
      surface: b.surface ? parseInt(b.surface, 10) : null,
      terrasse: b.terrasse ? parseInt(b.terrasse, 10) : null,
      jardin: b.jardin ? parseInt(b.jardin, 10) : null,
      ville: b.ville || null,
      province: b.province || null,
      adresse: b.adresse || null,
      projet: b.projet || null,
      unite: b.unite || null,
      pebNumero: b.pebNumero || null,
      pebClasse: b.pebClasse || null,
      pebKwh: b.pebKwh || null,
      urlClient: b.urlClient || null,
      images: Array.isArray(b.images) ? b.images : (existant?.images || []),
      statut,
      published: estVisible(statut), // dérivé du statut
    },
  }
}
