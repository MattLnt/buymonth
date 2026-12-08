import { prisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'
import { BienPublicCard } from '@/app/components/public/BienPublicCard'
import PublicNav from '@/app/components/PublicNav'
import PublicFooter from '@/app/components/PublicFooter'
import { estPromoteurActif } from '@/lib/facturation'
import { getConfigMensualite } from '@/lib/settings'
import { getT } from '@/lib/i18n/server'
import { bienEnLangue } from '@/lib/bienLangue'
import { AgenceHero } from '@/app/components/public/AgenceHero'
import { normaliserTheme, stylePolice } from '@/lib/themeAgence'
import { famillePolice } from '@/app/components/public/policesAgence'

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }) {
  const { slug } = await params
  const { t } = await getT()
  const client = await prisma.client.findUnique({ where: { slug }, select: { societe: true, subStatus: true, impayeDepuis: true, facturationManuelle: true } })
  if (!client || !estPromoteurActif(client)) return { title: t('Agence introuvable — BuyMonth', 'Vastgoedkantoor niet gevonden — BuyMonth') }
  return {
    title: t(`${client.societe} — Biens en mensualités | BuyMonth`, `${client.societe} — Panden in maandbedragen | BuyMonth`),
    description: t(
      `Découvrez les biens proposés par ${client.societe}, affichés en budget mensuel clair.`,
      `Ontdek de panden van ${client.societe}, getoond in een duidelijk maandbudget.`
    ),
    alternates: { canonical: `/agences/${slug}` },
  }
}

export default async function AgencePage({ params }) {
  const { slug } = await params
  const { lang, t } = await getT()

  const client = await prisma.client.findUnique({
    where: { slug },
    select: {
      id: true,
      societe: true,
      logoUrl: true,
      telephone: true,
      adresse: true,
      subStatus: true,
      impayeDepuis: true,
      facturationManuelle: true,
      pageTheme: true,
      biens: {
        where: { statut: { in: ['ACTIF', 'OPTION'] } },
        orderBy: { createdAt: 'desc' },
        select: {
          id: true, titre: true, mensualite: true, prixTotal: true, type: true,
          ville: true, province: true, chambres: true, sallesDeBain: true,
          surface: true, terrasse: true, jardin: true, statut: true, images: true, description: true,
          titreNl: true, descriptionNl: true, regime: true, demo: true,
        },
      },
    },
  })
  const cfg = await getConfigMensualite()

  // 404 si l'agence n'existe pas ou si le promoteur n'est pas abonné
  if (!client || !estPromoteurActif(client)) notFound()

  const WRAP = { maxWidth: 1240, margin: '0 auto', padding: '0 24px' }
  const nbBiens = client.biens.length
  const theme = normaliserTheme(client.pageTheme)
  const famille = famillePolice(theme.police)

  return (
    <div style={{ minHeight: '100vh', background: '#EEF1F6' }}>
      <PublicNav variant="clair" />

      {/* HERO AGENCE, aux couleurs choisies par le promoteur, sous le menu (64 px) */}
      <div style={{ paddingTop: 64 }} />
      <AgenceHero client={client} nbBiens={nbBiens} theme={theme} t={t} famille={famille} />

      {/* BIENS DE L'AGENCE (dans la police choisie par le promoteur, s'il en a choisi une) */}
      <div style={{ ...WRAP, padding: '32px 24px 64px', ...stylePolice(famille) }}>
        {nbBiens === 0 ? (
          <div style={{ background: '#fff', border: '1px dashed #D8DFE9', borderRadius: 16, padding: '64px 24px', textAlign: 'center' }}>
            <h2 style={{ fontSize: 17, fontWeight: 700, color: '#193B5E', margin: '0 0 6px' }}>{t('Aucun bien disponible pour le moment', 'Momenteel geen panden beschikbaar')}</h2>
            <p style={{ fontSize: 14, color: '#5A6275', margin: 0 }}>{t("Cette agence n'a pas de bien en ligne actuellement.", 'Dit vastgoedkantoor heeft momenteel geen panden online.')}</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 22 }}>
            {client.biens.map((b) => bienEnLangue(b, lang)).map((bien) => (
              <BienPublicCard key={bien.id} bien={bien} cfg={cfg} />
            ))}
          </div>
        )}
      </div>

      <PublicFooter />
    </div>
  )
}