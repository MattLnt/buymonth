'use client'

import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import { ColorPicker } from '@/app/components/dashboard/ColorPicker'
import { AgenceHero } from '@/app/components/public/AgenceHero'
import { THEMES_PROPOSES, fondTheme } from '@/lib/themeAgence'
import { ConfirmModal } from '@/app/components/dashboard/ConfirmModal'
import { useLang } from '@/app/components/i18n/LangProvider'

const card = { background: '#fff', border: '1px solid #EEF2F7', borderRadius: 16, padding: 24, marginBottom: 22 }
const labelStyle = { display: 'block', fontSize: 11, fontWeight: 700, color: '#5A6B7D', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 10 }

export function MaPageForm({ client, slug, enLigne, nbBiens, themeInitial, polices = [] }) {
  const { t } = useLang()
  const [theme, setTheme] = useState(themeInitial)
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState('')
  const [msgOk, setMsgOk] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)

  const set = (k) => (v) => setTheme((th) => ({ ...th, [k]: v }))
  const url = slug ? `/agences/${slug}` : null
  const famille = polices.find((p) => p.id === theme.police)?.famille || null

  async function enregistrer(reinitialiser = false) {
    setSaving(true); setMsg('')
    try {
      const res = await fetch('/api/client/page-theme', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(reinitialiser ? { reinitialiser: true } : { theme }),
      })
      const data = await res.json()
      if (!res.ok) { setMsgOk(false); setMsg(data.error || t('Erreur.', 'Fout.')); setSaving(false); return }
      setTheme(data.theme)
      setMsgOk(true)
      setMsg(reinitialiser ? t('Style BuyMonth rétabli ✓', 'BuyMonth-stijl hersteld ✓') : t('Enregistré ✓', 'Opgeslagen ✓'))
    } catch {
      setMsgOk(false); setMsg(t('Erreur réseau.', 'Netwerkfout.'))
    }
    setSaving(false)
  }

  const btnMode = (actif) => ({
    flex: 1, padding: '10px 14px', borderRadius: 10, cursor: 'pointer', fontSize: 13.5, fontWeight: 600,
    border: `1.5px solid ${actif ? '#193B5E' : '#E8EDF2'}`, background: actif ? '#193B5E' : '#FAFDFD', color: actif ? '#fff' : '#5A6B7D',
  })

  return (
    <div>
      {/* Lien vers la page publique */}
      <div style={{ ...card, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
        <div>
          <div style={{ fontSize: 15, fontWeight: 700, color: '#193B5E', marginBottom: 4 }}>{t('Adresse de votre page', 'Adres van uw pagina')}</div>
          <div style={{ fontSize: 13.5, color: '#5A6B7D' }}>{url ? `buymonth.be${url}` : t('Disponible dès que le nom de votre société est renseigné dans votre profil.', 'Beschikbaar zodra uw bedrijfsnaam in uw profiel is ingevuld.')}</div>
          {url && !enLigne && (
            <div style={{ fontSize: 12.5, color: '#8A6D1B', marginTop: 6 }}>{t("Votre page sera visible dès que votre abonnement sera actif.", 'Uw pagina is zichtbaar zodra uw abonnement actief is.')}</div>
          )}
        </div>
        {url && enLigne && (
          <Link href={url} target="_blank" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '11px 20px', borderRadius: 10, background: '#193B5E', color: '#fff', fontSize: 14, fontWeight: 600, textDecoration: 'none' }}>
            {t('Voir ma page', 'Mijn pagina bekijken')}
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6" /><polyline points="15 3 21 3 21 9" /><line x1="10" y1="14" x2="21" y2="3" /></svg>
          </Link>
        )}
      </div>

      {/* Aperçu en direct */}
      <div style={card}>
        <label style={labelStyle}>{t('Aperçu', 'Voorbeeld')}</label>
        <AgenceHero client={client} nbBiens={nbBiens} theme={theme} t={t} apercu famille={famille} />
      </div>

      {/* Réglages */}
      <div style={card}>
        <label style={labelStyle}>{t('Ambiances proposées', 'Voorgestelde stijlen')}</label>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: 10, marginBottom: 26 }}>
          {THEMES_PROPOSES.map((p) => (
            <button key={p.nom} type="button" onClick={() => setTheme((th) => ({ ...th, mode: p.mode, fond1: p.fond1, fond2: p.fond2, texte: p.texte, accent: p.accent }))}
              style={{ border: '1.5px solid #E8EDF2', borderRadius: 10, padding: 0, overflow: 'hidden', cursor: 'pointer', background: '#fff', textAlign: 'left' }}>
              <div style={{ height: 44, background: fondTheme(p), display: 'flex', alignItems: 'center', padding: '0 10px', gap: 6 }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: p.accent }} />
                <span style={{ fontSize: 12, fontWeight: 700, color: p.texte }}>Aa</span>
              </div>
              <div style={{ padding: '7px 10px', fontSize: 12.5, fontWeight: 600, color: '#193B5E' }}>{p.nom}</div>
            </button>
          ))}
        </div>

        <label style={labelStyle}>{t('Fond', 'Achtergrond')}</label>
        <div style={{ display: 'flex', gap: 10, marginBottom: 16, maxWidth: 420 }}>
          <button type="button" style={btnMode(theme.mode === 'uni')} onClick={() => set('mode')('uni')}>{t('Couleur unie', 'Effen kleur')}</button>
          <button type="button" style={btnMode(theme.mode === 'degrade')} onClick={() => set('mode')('degrade')}>{t('Dégradé', 'Kleurverloop')}</button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 14, marginBottom: 22 }}>
          <ColorPicker label={theme.mode === 'uni' ? t('Couleur du fond', 'Achtergrondkleur') : t('Début du dégradé', 'Begin van het verloop')} value={theme.fond1} onChange={set('fond1')} />
          {theme.mode === 'degrade' && (
            <ColorPicker label={t('Fin du dégradé', 'Einde van het verloop')} value={theme.fond2} onChange={set('fond2')} />
          )}
        </div>

        <label style={labelStyle}>{t('Textes', 'Teksten')}</label>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 14, marginBottom: 24 }}>
          <ColorPicker label={t('Nom, adresse, téléphone', 'Naam, adres, telefoon')} value={theme.texte} onChange={set('texte')} />
          <ColorPicker label={t('Étiquette « Partenaire BuyMonth »', 'Label « BuyMonth-partner »')} value={theme.accent} onChange={set('accent')} />
        </div>

        <label style={labelStyle}>{t('Police', 'Lettertype')}</label>
        <div style={{ maxWidth: 320, marginBottom: 8 }}>
          <ChoixPolice
            valeur={theme.police || null}
            options={[{ id: null, nom: t('BuyMonth (par défaut)', 'BuyMonth (standaard)'), famille: null }, ...polices]}
            onChange={set('police')}
          />
        </div>
        {theme.police === 'aptos' && (
          <div style={{ fontSize: 12.5, color: '#8A6D1B', marginBottom: 8 }}>
            {t("Aptos est une police Microsoft : elle s'affiche chez les visiteurs qui l'ont sur leur ordinateur (Office récent). Les autres voient une police très proche.", 'Aptos is een lettertype van Microsoft: het verschijnt bij bezoekers die het op hun computer hebben (recente Office). Anderen zien een sterk gelijkend lettertype.')}
          </div>
        )}
        <div style={{ marginBottom: 24 }} />

        <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
          <button type="button" onClick={() => enregistrer(false)} disabled={saving} style={{ padding: '12px 24px', borderRadius: 10, background: '#7CB8A8', color: '#0F2A22', border: 'none', fontSize: 14, fontWeight: 700, cursor: saving ? 'wait' : 'pointer' }}>
            {saving ? t('Enregistrement...', 'Opslaan...') : t('Enregistrer', 'Opslaan')}
          </button>
          <button type="button" onClick={() => setConfirmReset(true)} disabled={saving} style={{ padding: '12px 18px', borderRadius: 10, background: 'transparent', color: '#5A6B7D', border: '1.5px solid #E8EDF2', fontSize: 13.5, fontWeight: 600, cursor: saving ? 'wait' : 'pointer' }}>
            {t('Revenir au style BuyMonth', 'Terug naar de BuyMonth-stijl')}
          </button>
          {msg && <span style={{ fontSize: 13.5, fontWeight: 600, color: msgOk ? '#249E7C' : '#E5484D' }}>{msg}</span>}
        </div>
      </div>

      <ConfirmModal
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        onConfirm={async () => { await enregistrer(true); setConfirmReset(false) }}
        loading={saving}
        danger={false}
        title={t('Revenir au style BuyMonth ?', 'Terug naar de BuyMonth-stijl?')}
        message={t('Vos couleurs et votre police seront remplacées par celles de BuyMonth sur votre page.', 'Uw eigen kleuren en lettertype worden op uw pagina vervangen door die van BuyMonth.')}
        confirmLabel={t('Revenir au style BuyMonth', 'Terug naar de BuyMonth-stijl')}
      />
    </div>
  )
}

// Liste déroulante compacte des polices : chaque nom est écrit dans sa police.
function ChoixPolice({ valeur, options, onChange }) {
  const [open, setOpen] = useState(false)
  const [versLeHaut, setVersLeHaut] = useState(false)
  const ref = useRef(null)
  const actuelle = options.find((o) => o.id === valeur) || options[0]

  useEffect(() => {
    if (!open) return
    const fermer = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', fermer)
    return () => document.removeEventListener('mousedown', fermer)
  }, [open])

  function basculer() {
    if (!open && ref.current) {
      const r = ref.current.getBoundingClientRect()
      const dessous = window.innerHeight - r.bottom
      setVersLeHaut(dessous < 340 && r.top > dessous)
    }
    setOpen((o) => !o)
  }

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button type="button" onClick={basculer}
        style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, width: '100%', border: '1.5px solid #E8EDF2', borderRadius: 10, padding: '11px 12px', background: '#fff', cursor: 'pointer', fontSize: 14.5, color: '#193B5E', fontFamily: actuelle.famille || undefined }}>
        <span>{actuelle.nom}</span>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#5A6B7D" strokeWidth="2.5" style={{ transform: open ? 'rotate(180deg)' : 'none' }}><polyline points="6 9 12 15 18 9" /></svg>
      </button>
      {open && (
        <div style={{ position: 'absolute', ...(versLeHaut ? { bottom: 'calc(100% + 6px)' } : { top: 'calc(100% + 6px)' }), left: 0, right: 0, zIndex: 60, background: '#fff', border: '1px solid #EEF2F7', borderRadius: 12, boxShadow: '0 16px 40px rgba(25,59,94,0.18)', padding: 6 }}>
          {options.map((o) => {
            const actif = o.id === valeur
            return (
              <button key={o.id || 'buymonth'} type="button" onClick={() => { onChange(o.id); setOpen(false) }}
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', border: 'none', borderRadius: 8, padding: '8px 10px', background: actif ? '#F3F7FB' : 'transparent', cursor: 'pointer', fontSize: 14.5, color: '#193B5E', textAlign: 'left', fontFamily: o.famille || undefined }}>
                <span>{o.nom}</span>
                {actif && <span style={{ color: '#249E7C', fontSize: 13 }}>✓</span>}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
