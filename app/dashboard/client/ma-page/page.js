import { getCurrentClient } from '@/lib/session'
import { prisma } from '@/lib/prisma'
import { PageHeader } from '@/app/components/dashboard/Ui'
import { estPromoteurActif } from '@/lib/facturation'
import { normaliserTheme } from '@/lib/themeAgence'
import { getT } from '@/lib/i18n/server'
import { MaPageForm } from './MaPageForm'
import { POLICES } from '@/app/components/public/policesAgence'

export const dynamic = 'force-dynamic'

export default async function MaPage() {
  const client = await getCurrentClient()
  const { t } = await getT()
  const nbBiens = await prisma.bien.count({ where: { clientId: client.id, statut: { in: ['ACTIF', 'OPTION'] } } })

  return (
    <>
      <PageHeader
        title={t('Ma page', 'Mijn pagina')}
        subtitle={t('Votre page sur BuyMonth, avec tous vos biens en ligne. Choisissez ses couleurs et sa police.', 'Uw pagina op BuyMonth, met al uw panden online. Kies de kleuren en het lettertype.')}
      />
      <MaPageForm
        client={{ societe: client.societe, logoUrl: client.logoUrl, adresse: client.adresse, telephone: client.telephone }}
        slug={client.slug}
        enLigne={estPromoteurActif(client)}
        nbBiens={nbBiens}
        themeInitial={normaliserTheme(client.pageTheme)}
        personnalise={!!client.pageTheme}
        polices={POLICES}
      />
    </>
  )
}
