'use client'

import { useState, useRef } from 'react'
import { FormSection } from '@/app/components/dashboard/FormSection'
import { FormSelect } from '@/app/components/dashboard/FormSelect'
import { ColorPicker } from '@/app/components/dashboard/ColorPicker'
import { Badge } from './Badge'
import { MENSUALITE_CONFIG } from '@/lib/mensualiteConfig'
import { useLang } from '@/app/components/i18n/LangProvider'
import { locale, makeT, withLang } from '@/lib/i18n/config'

const BASE_URL = typeof window !== 'undefined' ? window.location.origin : ''

const pct = (t, lang) => new Intl.NumberFormat(locale(lang), { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(t * 100) + ' %'

const ic = {
  bien: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" /><polyline points="9 22 9 12 15 12 15 22" /></svg>,
  palette: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="13.5" cy="6.5" r=".5" /><circle cx="17.5" cy="10.5" r=".5" /><circle cx="8.5" cy="7.5" r=".5" /><circle cx="6.5" cy="12.5" r=".5" /><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 011.668-1.668h1.996c3.051 0 5.555-2.504 5.555-5.555C21.965 6.012 17.461 2 12 2z" /></svg>,
  code: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><polyline points="16 18 22 12 16 6" /><polyline points="8 6 2 12 8 18" /></svg>,
}

function buildSVG({ mensualite, premium, style, primaire, accent, fond, cTitre, cMentions, cCredit, cfg, lang = 'fr' }) {
  // Le badge téléchargé suit la langue choisie pour le widget, pas celle du dashboard
  const t = makeT(lang)
  const dark = style === 'dark'
  const bg = fond || (dark ? '#16324F' : '#FFFFFF')
  const textMain = cTitre || (dark ? '#FFFFFF' : '#16324F')
  const textMuted = cMentions || (dark ? '#9FB0C4' : '#8A92A6')
  const textCredit = cCredit || (dark ? '#9FB0C4' : '#8A92A6')
  const w = 320, h = 300
  const header = premium
    ? `<rect x="137" y="20" width="46" height="46" rx="10" fill="${accent}"/>`
    : `<text x="160" y="50" font-family="system-ui,Arial,sans-serif" font-size="22" font-weight="700" text-anchor="middle"><tspan fill="#FFFFFF">Buy</tspan><tspan fill="${accent}">Month</tspan></text>`

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <rect width="${w}" height="${h}" rx="16" fill="${bg}" stroke="#EEF2F7"/>
  <path d="M0 16 Q0 0 16 0 H304 Q320 0 320 16 V84 H0 Z" fill="${primaire}"/>
  ${header}
  <text x="160" y="128" font-family="system-ui,Arial,sans-serif" font-size="14" font-weight="600" fill="${textMain}" text-anchor="middle">${t('Propriétaire de ce bien dès', 'Eigenaar van dit pand vanaf')}</text>
  <text x="160" y="178" font-family="system-ui,Arial,sans-serif" font-size="40" font-weight="700" fill="${accent}" text-anchor="middle">${mensualite ? mensualite.toLocaleString(locale(lang)) : '—'} €<tspan font-size="19">${t('/mois*', '/maand*')}</tspan></text>
  <line x1="24" y1="200" x2="296" y2="200" stroke="#EEF2F7"/>
  <text x="160" y="220" font-family="system-ui,Arial,sans-serif" font-size="8.5" fill="${textMuted}" text-anchor="middle">${t("* Emprunter de l'argent coûte aussi de l'argent. Estimation indicative, hors droits", '* Let op, geld lenen kost ook geld. Indicatieve raming, exclusief')}</text>
  <text x="160" y="233" font-family="system-ui,Arial,sans-serif" font-size="8.5" fill="${textMuted}" text-anchor="middle">${t(
    `d'enregistrement et frais de notaire (apport ${Math.round(cfg.apportPct * 100)} %, ${Math.round(cfg.dureeMois / 12)} ans, taux ${pct(cfg.tauxAnnuel, lang)}, TAEG ${pct(cfg.taegAnnuel, lang)}).`,
    `registratierechten en notariskosten (eigen inbreng ${Math.round(cfg.apportPct * 100)} %, ${Math.round(cfg.dureeMois / 12)} jaar, rentevoet ${pct(cfg.tauxAnnuel, lang)}, JKP ${pct(cfg.taegAnnuel, lang)}).`
  )}</text>
  <text x="160" y="246" font-family="system-ui,Arial,sans-serif" font-size="8.5" fill="${textMuted}" text-anchor="middle">${t("Sous réserve d'acceptation du dossier.", 'Onder voorbehoud van aanvaarding van het dossier.')}</text>
  <text x="160" y="263" font-family="system-ui,Arial,sans-serif" font-size="8.5" font-weight="600" fill="${textCredit}" text-anchor="middle">${t('Hypothèses fournies par BuyMonth Finance, nom commercial', 'Hypotheses aangeleverd door BuyMonth Finance, handelsnaam')}</text>
  <text x="160" y="275" font-family="system-ui,Arial,sans-serif" font-size="8.5" font-weight="600" fill="${textCredit}" text-anchor="middle">${t('de JG Management SRL, intermédiaire de crédit.', 'van JG Management SRL, kredietbemiddelaar.')}</text>
</svg>`
}

export function WidgetGenerator({ biens, plan, cfg: cfgProp }) {
  const cfg = { ...MENSUALITE_CONFIG, ...(cfgProp || {}) }
  const { lang, t } = useLang()
  // Langue du badge intégré (FR / NL), indépendante de la langue du dashboard
  const [widgetLang, setWidgetLang] = useState(lang)
  const tw = makeT(widgetLang)
  const isPremiumPlan = plan === 'PRO_PLUS' || plan === 'PREMIUM'
  const [bienId, setBienId] = useState(biens[0]?.id || '')
  const [style, setStyle] = useState('light')
  const [format, setFormat] = useState('badge') // 'badge' ou 'bandeau'
  const [premium, setPremium] = useState(false)
  const [couleurMode, setCouleurMode] = useState('buymonth')
  const [primaire, setPrimaire] = useState('#16324F')
  const [accent, setAccent] = useState('#7CB8A8')
  const [fond, setFond] = useState('#FFFFFF')
  const [cTitre, setCTitre] = useState('#16324F')
  const [cMentions, setCMentions] = useState('#8A92A6')
  const [cCredit, setCCredit] = useState('#8A92A6')
  const [logoUrl, setLogoUrl] = useState('')
  const [uploadingLogo, setUploadingLogo] = useState(false)
  const [copied, setCopied] = useState('')
  const logoInput = useRef(null)

  const bien = biens.find((b) => b.id === bienId)
  const mensualite = bien?.mensualite || null

  const perso = premium && couleurMode === 'perso'
  const effPrimaire = perso ? primaire : '#16324F'
  const effAccent = perso ? accent : '#7CB8A8'
  const effFond = perso ? fond : (style === 'dark' ? '#16324F' : '#FFFFFF')
  const effTitre = perso ? cTitre : (style === 'dark' ? '#FFFFFF' : '#16324F')
  const effMentions = perso ? cMentions : (style === 'dark' ? '#9FB0C4' : '#8A92A6')
  const effCredit = perso ? cCredit : (style === 'dark' ? '#9FB0C4' : '#8A92A6')

  const params = new URLSearchParams()
  if (bienId) params.set('bien', bienId)
  if (premium) params.set('premium', '1')
  if (style === 'dark') params.set('theme', 'dark')
  if (format === 'bandeau') params.set('format', 'bandeau')
  if (perso) {
    params.set('primaire', primaire.replace('#', ''))
    params.set('accent', accent.replace('#', ''))
    params.set('fond', fond.replace('#', ''))
    params.set('ctitre', cTitre.replace('#', ''))
    params.set('cmentions', cMentions.replace('#', ''))
    params.set('ccredit', cCredit.replace('#', ''))
  }
  if (premium && logoUrl) params.set('logo', encodeURIComponent(logoUrl))
  if (widgetLang === 'nl') params.set('lang', 'nl')
  const embedUrl = `${BASE_URL}/embed/badge?${params.toString()}`

  // Lien du simulateur pour ce bien (bouton « Simuler ma mensualité »)
  const simulateurUrl = withLang(bienId ? `${BASE_URL}/biens/${bienId}#simuler` : `${BASE_URL}/biens`, widgetLang)

  // Code recommandé : une ligne, le widget se place là où elle est collée et règle sa hauteur seul (public/widget.js)
  const attr = (v) => String(v).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
  const scriptCode = `<script src="${BASE_URL}/widget.js" ${[...params.entries()].map(([k, v]) => `data-${k}="${attr(v)}"`).join(' ')} async></script>`
  // Secours, pour les sites qui refusent les scripts : iframe seule, hauteur fixe
  const iframeCode = format === 'bandeau'
    ? `<iframe src="${embedUrl}" title="${tw('Mensualité BuyMonth', 'Maandbedrag BuyMonth')}" loading="lazy" referrerpolicy="no-referrer" style="border:0;width:100%;height:230px;"></iframe>`
    : `<iframe src="${embedUrl}" title="${tw('Mensualité BuyMonth', 'Maandbedrag BuyMonth')}" loading="lazy" referrerpolicy="no-referrer" style="border:0;width:344px;max-width:100%;height:312px;"></iframe>`
  const htmlCode = `<a href="${bien?.urlClient || '#'}" target="_blank" rel="noopener" style="display:inline-block;text-decoration:none">\n  <img src="${BASE_URL}/api/widget/image?${params.toString()}" alt="${tw(`Propriétaire dès ${mensualite} €/mois`, `Eigenaar vanaf ${mensualite} €/maand`)}" style="width:320px;height:auto" />\n</a>`

  function copy(text, key) {
    navigator.clipboard.writeText(text)
    setCopied(key)
    setTimeout(() => setCopied(''), 1800)
  }

  async function handleLogo(e) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadingLogo(true)
    try {
      const fd = new FormData()
      fd.append('file', file)
      const res = await fetch('/api/upload', { method: 'POST', body: fd })
      const data = await res.json()
      if (res.ok && data.url) setLogoUrl(data.url)
    } catch {}
    finally {
      setUploadingLogo(false)
      if (logoInput.current) logoInput.current.value = ''
    }
  }

  function downloadSVG() {
    const svg = buildSVG({ mensualite, premium, style, primaire: effPrimaire, accent: effAccent, fond: effFond, cTitre: effTitre, cMentions: effMentions, cCredit: effCredit, cfg, lang: widgetLang })
    const blob = new Blob([svg], { type: 'image/svg+xml' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `badge-buymonth-${bienId}.svg`
    a.click()
    URL.revokeObjectURL(url)
  }

  function downloadPNG() {
    const svg = buildSVG({ mensualite, premium, style, primaire: effPrimaire, accent: effAccent, fond: effFond, cTitre: effTitre, cMentions: effMentions, cCredit: effCredit, cfg, lang: widgetLang })
    const img = new Image()
    const svgBlob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' })
    const url = URL.createObjectURL(svgBlob)
    img.onload = () => {
      const scale = 3
      const canvas = document.createElement('canvas')
      canvas.width = 320 * scale
      canvas.height = 288 * scale
      const ctx = canvas.getContext('2d')
      ctx.scale(scale, scale)
      ctx.drawImage(img, 0, 0)
      URL.revokeObjectURL(url)
      canvas.toBlob((blob) => {
        const purl = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = purl
        a.download = `badge-buymonth-${bienId}.png`
        a.click()
        URL.revokeObjectURL(purl)
      })
    }
    img.src = url
  }

  const labelStyle = { display: 'block', fontSize: 11, fontWeight: 700, color: '#5A6B7D', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 8 }
  const sousTitre = { fontSize: 11.5, fontWeight: 700, color: '#8A92A6', textTransform: 'uppercase', letterSpacing: '0.05em', margin: '4px 0 12px' }
  const toggleBtn = (active, disabled) => ({
    flex: 1, padding: '10px', borderRadius: 10,
    border: `1.5px solid ${active ? '#7CB8A8' : '#E8EDF2'}`,
    background: active ? 'rgba(124,184,168,0.1)' : '#fff',
    color: disabled ? '#B7C0CE' : '#193B5E', fontSize: 13, fontWeight: 600,
    cursor: disabled ? 'not-allowed' : 'pointer',
  })
  const preBox = { margin: 0, padding: '14px', paddingRight: 78, background: '#0F2438', color: '#A8C5D6', borderRadius: 10, fontSize: 11.5, overflowX: 'auto', fontFamily: 'monospace', lineHeight: 1.5, whiteSpace: 'pre', maxWidth: '100%', boxSizing: 'border-box' }
  const copyBtn = { position: 'absolute', top: 10, right: 10, padding: '6px 12px', borderRadius: 8, background: '#7CB8A8', color: '#16324F', border: 'none', fontSize: 12, fontWeight: 700, cursor: 'pointer' }

  const checker = `repeating-conic-gradient(#EAEFF5 0% 25%, #F7F9FC 0% 50%) 50% / 20px 20px`

  const bienOptions = biens.map((b) => ({
    value: b.id,
    label: `${b.titre} — ${b.mensualite} €/${t('mois', 'maand')}`,
  }))

  return (
    <div className="wg-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 16, alignItems: 'start' }}>
      <style>{`@media (max-width: 1024px){ .wg-grid { grid-template-columns: 1fr !important; } }`}</style>

      {/* COLONNE CONFIG */}
      <div style={{ minWidth: 0 }}>
        <FormSection icon={ic.bien} title={t('Choisir un bien', 'Een pand kiezen')} subtitle={t('Le badge affichera sa mensualité', 'De badge toont het maandbedrag ervan')}>
          <FormSelect
            value={bienId}
            onChange={setBienId}
            options={bienOptions}
            placeholder={t('Sélectionner un bien', 'Selecteer een pand')}
          />
        </FormSection>

        <FormSection icon={ic.palette} title={t('Apparence', 'Weergave')} subtitle={t('Style et personnalisation', 'Stijl en personalisatie')}>
          <label style={labelStyle}>{t('Langue du badge', 'Taal van de badge')}</label>
          <div style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
            <button type="button" onClick={() => setWidgetLang('fr')} style={toggleBtn(widgetLang === 'fr')}>Français</button>
            <button type="button" onClick={() => setWidgetLang('nl')} style={toggleBtn(widgetLang === 'nl')}>Nederlands</button>
          </div>

          <label style={labelStyle}>{t('Forme', 'Vorm')}</label>
          <div style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
            <button type="button" onClick={() => setFormat('badge')} style={toggleBtn(format === 'badge')}>{t('Badge', 'Badge')}</button>
            <button type="button" onClick={() => { if (isPremiumPlan) setFormat('bandeau') }} disabled={!isPremiumPlan} style={toggleBtn(format === 'bandeau', !isPremiumPlan)}>
              {t('Bandeau', 'Banner')}{!isPremiumPlan && ' · Pro+ 🔒'}
            </button>
          </div>
          {format === 'bandeau' && (
            <p style={{ fontSize: 12, color: '#8A92A6', margin: '-8px 0 20px', lineHeight: 1.5 }}>
              {t("Se glisse dans la fiche du bien sur votre site, sur toute la largeur, avec un bouton « Simulation ».", 'Past in de fiche van het pand op uw website, over de volle breedte, met een knop « Simulatie ».')}
            </p>
          )}

          <label style={labelStyle}>{t('Style', 'Stijl')}</label>
          <div style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
            <button type="button" onClick={() => setStyle('light')} style={toggleBtn(style === 'light')}>{t('Clair', 'Licht')}</button>
            <button type="button" onClick={() => setStyle('dark')} style={toggleBtn(style === 'dark')}>{t('Foncé', 'Donker')}</button>
          </div>

          <label style={labelStyle}>{t('Thème', 'Thema')}</label>
          <div style={{ display: 'flex', gap: 10 }}>
            <button type="button" onClick={() => setPremium(false)} style={toggleBtn(!premium)}>{t('Classique', 'Klassiek')}</button>
            <button type="button" onClick={() => { if (isPremiumPlan) setPremium(true) }} disabled={!isPremiumPlan} style={toggleBtn(premium, !isPremiumPlan)}>
              Pro+{!isPremiumPlan && ' 🔒'}
            </button>
          </div>

          {!isPremiumPlan && (
            <p style={{ fontSize: 12, color: '#A9B0BE', margin: '14px 0 0', lineHeight: 1.5 }}>
              {t('La personnalisation (logo, couleurs) est réservée à la formule Pro+.', 'Personalisatie (logo, kleuren) is voorbehouden aan de formule Pro+.')}
            </p>
          )}

          {premium && isPremiumPlan && (
            <div style={{ marginTop: 22, paddingTop: 22, borderTop: '1px solid #F2F5FA' }}>
              <label style={labelStyle}>{t('Votre logo', 'Uw logo')}</label>
              <input ref={logoInput} type="file" accept="image/*" onChange={handleLogo} style={{ display: 'none' }} />
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
                {logoUrl ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ width: 56, height: 40, borderRadius: 8, background: '#16324F', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 4 }}>
                      <img src={logoUrl} alt={t('logo', 'logo')} style={{ maxHeight: 32, maxWidth: 48, objectFit: 'contain' }} />
                    </div>
                    <button type="button" onClick={() => setLogoUrl('')} style={{ fontSize: 12, color: '#E5484D', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600 }}>{t('Retirer', 'Verwijderen')}</button>
                  </div>
                ) : (
                  <button type="button" onClick={() => logoInput.current?.click()} disabled={uploadingLogo} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '10px 16px', borderRadius: 10, border: '1.5px dashed #C8D4E2', background: '#FAFDFD', color: '#5A6B7D', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
                    {uploadingLogo ? t('Envoi...', 'Uploaden...') : t('↑ Uploader mon logo', '↑ Mijn logo uploaden')}
                  </button>
                )}
              </div>

              <label style={labelStyle}>{t('Couleurs', 'Kleuren')}</label>
              <div style={{ display: 'flex', gap: 10, marginBottom: couleurMode === 'perso' ? 18 : 0 }}>
                <button type="button" onClick={() => setCouleurMode('buymonth')} style={toggleBtn(couleurMode === 'buymonth')}>{t('Couleurs BuyMonth', 'BuyMonth-kleuren')}</button>
                <button type="button" onClick={() => setCouleurMode('perso')} style={toggleBtn(couleurMode === 'perso')}>{t('Personnalisées', 'Eigen kleuren')}</button>
              </div>

              {couleurMode === 'perso' && (
                <>
                  {/* Couleurs du badge */}
                  <p style={sousTitre}>{t('Couleurs du badge', 'Kleuren van de badge')}</p>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 18 }}>
                    <ColorPicker label={t('Couleur principale', 'Hoofdkleur')} value={primaire} onChange={setPrimaire} />
                    <ColorPicker label={t('Couleur mensualité', 'Kleur maandbedrag')} value={accent} onChange={setAccent} />
                    <ColorPicker label={t('Couleur de fond', 'Achtergrondkleur')} value={fond} onChange={setFond} />
                  </div>

                  {/* Couleurs des textes */}
                  <p style={sousTitre}>{t('Couleurs des textes', 'Tekstkleuren')}</p>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                    <ColorPicker label={t('Titre', 'Titel')} value={cTitre} onChange={setCTitre} />
                    <ColorPicker label={t('Mentions légales', 'Wettelijke vermeldingen')} value={cMentions} onChange={setCMentions} />
                    <ColorPicker label={t('Ligne crédit', 'Kredietregel')} value={cCredit} onChange={setCCredit} />
                  </div>
                </>
              )}
            </div>
          )}
        </FormSection>

        {/* Code d'intégration — toujours disponible (widget gratuit/inclus) */}
        <FormSection icon={ic.code} title={t("Code d'intégration", 'Integratiecode')} subtitle={t('Copiez le code sur le site du bien', 'Kopieer de code naar de website van het pand')}>
          <label style={labelStyle}>{t('Option A — une ligne à coller (recommandée)', 'Optie A — één regel om te plakken (aanbevolen)')}</label>
          <div style={{ position: 'relative', marginBottom: 6 }}>
            <pre style={preBox}>{scriptCode}</pre>
            <button type="button" onClick={() => copy(scriptCode, 'script')} style={copyBtn}>{copied === 'script' ? t('Copié ✓', 'Gekopieerd ✓') : t('Copier', 'Kopiëren')}</button>
          </div>
          <p style={{ fontSize: 12, color: '#8A92A6', margin: '0 0 18px', lineHeight: 1.5 }}>
            {t("Le widget s'affiche à l'endroit où la ligne est collée et prend tout seul la bonne hauteur, sur ordinateur comme sur mobile.", 'De widget verschijnt waar de regel geplakt wordt en neemt vanzelf de juiste hoogte aan, op computer en op mobiel.')}
          </p>
          <label style={labelStyle}>{t("Option B — iframe (si votre site n'accepte pas les scripts)", 'Optie B — iframe (als uw website geen scripts toelaat)')}</label>
          <div style={{ position: 'relative', marginBottom: 18 }}>
            <pre style={preBox}>{iframeCode}</pre>
            <button type="button" onClick={() => copy(iframeCode, 'iframe')} style={copyBtn}>{copied === 'iframe' ? t('Copié ✓', 'Gekopieerd ✓') : t('Copier', 'Kopiëren')}</button>
          </div>
          {format === 'badge' && (
            <>
              <label style={labelStyle}>{t('Option C — image (HTML)', 'Optie C — afbeelding (HTML)')}</label>
              <div style={{ position: 'relative' }}>
                <pre style={preBox}>{htmlCode}</pre>
                <button type="button" onClick={() => copy(htmlCode, 'html')} style={copyBtn}>{copied === 'html' ? t('Copié ✓', 'Gekopieerd ✓') : t('Copier', 'Kopiëren')}</button>
              </div>
            </>
          )}
        </FormSection>
      </div>

      {/* COLONNE PREVIEW */}
      <div style={{ position: 'sticky', top: 24, minWidth: 0 }}>
        <div style={{ background: checker, border: '1px solid #EEF2F7', borderRadius: 16, padding: format === 'bandeau' ? 16 : 28, display: 'flex', justifyContent: 'center', marginBottom: 16 }}>
          <Badge mensualite={mensualite} cfg={cfg} premium={premium} theme={style} couleurPrimaire={effPrimaire} couleurAccent={effAccent} couleurFond={effFond} couleurTitre={effTitre} couleurMentions={effMentions} couleurCredit={effCredit} logoUrl={premium ? logoUrl : null} width={280} lang={widgetLang} format={format} lienSimulation={simulateurUrl} />
        </div>

        {/* Bouton « Simuler ma mensualité » → simulateur du bien */}
        <a href={simulateurUrl} target="_blank" rel="noopener noreferrer" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '12px', borderRadius: 10, background: '#7CB8A8', color: '#0F2A22', textDecoration: 'none', fontSize: 13.5, fontWeight: 700, marginBottom: 10 }}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="4" y="2" width="16" height="20" rx="2" /><line x1="8" y1="6" x2="16" y2="6" /><line x1="8" y1="10" x2="16" y2="10" /><line x1="8" y1="14" x2="12" y2="14" /></svg>
          {t('Simuler ma mensualité', 'Mijn maandbedrag berekenen')}
        </a>

        {format === 'badge' && <div style={{ display: 'flex', gap: 10 }}>
          <button type="button" onClick={downloadSVG} style={{ flex: 1, padding: '11px', borderRadius: 10, background: '#193B5E', color: '#fff', border: 'none', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
            {t('Télécharger SVG', 'SVG downloaden')}
          </button>
          <button type="button" onClick={downloadPNG} style={{ flex: 1, padding: '11px', borderRadius: 10, background: '#fff', color: '#193B5E', border: '1.5px solid #E8EDF2', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
            {t('Télécharger PNG', 'PNG downloaden')}
          </button>
        </div>}
      </div>
    </div>
  )
}