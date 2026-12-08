import { prisma } from '@/lib/prisma'
import { getConfigMensualite, calculMensualiteServeur } from '@/lib/settings'
import { Badge } from '@/app/components/widget/Badge'
import { normLang, withLang } from '@/lib/i18n/config'
import { AjusteHauteur } from '../AjusteHauteur'

export const dynamic = 'force-dynamic'

export default async function EmbedBadgePage({ searchParams }) {
  const sp = await searchParams
  const bienId = sp.bien
  const premium = sp.premium === '1'
  // Langue du badge : uniquement ?lang= dans l'URL de l'iframe (site du promoteur), FR sinon
  const lang = normLang(Array.isArray(sp.lang) ? sp.lang[0] : sp.lang)
  const theme = sp.theme === 'dark' ? 'dark' : 'light'
  let format = 'badge'
  const couleurPrimaire = sp.primaire ? `#${sp.primaire.replace('#', '')}` : '#16324F'
  const couleurAccent = sp.accent ? `#${sp.accent.replace('#', '')}` : '#7CB8A8'
  const couleurFond = sp.fond ? `#${sp.fond.replace('#', '')}` : null
  const couleurTitre = sp.ctitre ? `#${sp.ctitre.replace('#', '')}` : null
  const couleurMentions = sp.cmentions ? `#${sp.cmentions.replace('#', '')}` : null
  const couleurCredit = sp.ccredit ? `#${sp.ccredit.replace('#', '')}` : null
  const logoUrl = premium && sp.logo ? decodeURIComponent(sp.logo) : null

  let mensualite = null
  let urlClient = null

  if (bienId) {
    const bien = await prisma.bien.findUnique({ where: { id: bienId }, include: { client: { select: { formule: true } } } })
    if (bien) {
      // Bandeau réservé à la formule Pro+ (décision du 09/12/2026) : sinon, badge classique
      const proPlus = bien.client?.formule === 'PRO_PLUS' || bien.client?.formule === 'PREMIUM'
      if (sp.format === 'bandeau' && proPlus) format = 'bandeau'
      mensualite = bien.mensualite || (await calculMensualiteServeur(bien.prixTotal, bien.regime))
      urlClient = bien.urlClient
      // incrémente les vues du widget (fire and forget)
      prisma.widget.updateMany({ where: { bienId: bien.id }, data: { vues: { increment: 1 } } }).catch(() => {})
    }
  }

  const cfg = await getConfigMensualite()

  const content = (
    <Badge
      mensualite={mensualite}
      cfg={cfg}
      premium={premium}
      theme={theme}
      couleurPrimaire={couleurPrimaire}
      couleurAccent={couleurAccent}
      couleurFond={couleurFond}
      couleurTitre={couleurTitre}
      couleurMentions={couleurMentions}
      couleurCredit={couleurCredit}
      logoUrl={logoUrl}
      width={320}
      lang={lang}
      format={format}
      lienSimulation={bienId ? withLang(`/biens/${bienId}#simuler`, lang) : null}
    />
  )

  // Bandeau : toute la largeur de l'iframe, sans marge, le bouton « Simulation » fait office de lien
  if (format === 'bandeau') {
    return <AjusteHauteur>{content}</AjusteHauteur>
  }

  return (
    <AjusteHauteur>
      <div style={{ margin: 0, padding: 12, display: 'flex', justifyContent: 'center', alignItems: 'flex-start', background: 'transparent' }}>
        {urlClient ? (
          <a href={urlClient} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none', display: 'block', maxWidth: '100%' }}>
            {content}
          </a>
        ) : (
          content
        )}
      </div>
    </AjusteHauteur>
  )
}