import { fondTheme, rgba, stylePolice } from '@/lib/themeAgence'

// Haut de la page publique d'un promoteur, aux couleurs qu'il a choisies.
// Utilisé par /agences/[slug] et par l'aperçu de « Ma page » dans son espace.
// `t` : fonction de traduction (serveur ou client), `apercu` : rendu dans le dashboard,
// `famille` : police choisie par le promoteur (font-family CSS), null = polices BuyMonth.
export function AgenceHero({ client, nbBiens, theme, t, apercu = false, famille = null }) {
  const WRAP = { maxWidth: 1240, margin: '0 auto', padding: '0 24px' }
  const secondaire = rgba(theme.texte, 0.75)

  return (
    <div style={{ position: 'relative', padding: '40px 0', overflow: 'hidden', background: fondTheme(theme), borderRadius: apercu ? 14 : 0, ...stylePolice(famille) }}>
      <div style={{ position: 'absolute', top: '-25%', right: '-5%', width: 520, height: 520, borderRadius: '50%', background: `radial-gradient(circle, ${rgba(theme.accent, 0.18)} 0%, transparent 65%)`, pointerEvents: 'none' }} />

      <div style={{ ...WRAP, position: 'relative' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap' }}>
          {/* Logo ou initiale */}
          <div style={{ width: 76, height: 76, borderRadius: 18, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, overflow: 'hidden', boxShadow: '0 8px 24px rgba(0,0,0,0.15)' }}>
            {client.logoUrl ? (
              <img src={client.logoUrl} alt={client.societe} style={{ width: '100%', height: '100%', objectFit: 'contain', padding: 8 }} />
            ) : (
              <span style={{ fontSize: 32, fontWeight: 800, color: '#16324F' }}>{client.societe?.[0]?.toUpperCase()}</span>
            )}
          </div>

          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: rgba(theme.accent, 0.14), border: `1px solid ${rgba(theme.accent, 0.3)}`, borderRadius: 20, padding: '5px 12px', marginBottom: 12 }}>
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: theme.accent }} />
              <span style={{ fontSize: 11, fontWeight: 700, color: theme.accent, letterSpacing: '0.06em' }}>{t('PARTENAIRE BUYMONTH', 'BUYMONTH-PARTNER')}</span>
            </div>
            <h1 style={{ fontSize: 34, fontWeight: 700, color: theme.texte, margin: '0 0 8px', letterSpacing: '-0.02em', lineHeight: 1.1 }}>{client.societe}</h1>
            <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap', fontSize: 14, color: secondaire }}>
              <span>{t(
                `${nbBiens} bien${nbBiens > 1 ? 's' : ''} disponible${nbBiens > 1 ? 's' : ''}`,
                `${nbBiens} beschikba${nbBiens === 1 ? 'ar pand' : 're panden'}`
              )}</span>
              {client.adresse && (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" /><circle cx="12" cy="10" r="3" /></svg>
                  {client.adresse}
                </span>
              )}
              {client.telephone && (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72c.13.96.36 1.9.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.9.34 1.85.57 2.81.7A2 2 0 0122 16.92z" /></svg>
                  {client.telephone}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
