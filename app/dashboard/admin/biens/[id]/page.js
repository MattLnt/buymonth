import { prisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { PageHeader } from '@/app/components/dashboard/Ui'
import { BienForm } from '@/app/components/dashboard/BienForm'
import { getConfigMensualite } from '@/lib/settings'

export const dynamic = 'force-dynamic'

// Modification d'un bien par l'admin BuyMonth, pour le compte du promoteur.
export default async function AdminEditBienPage({ params }) {
  const { id } = await params
  const bien = await prisma.bien.findUnique({ where: { id }, include: { client: { select: { id: true, societe: true } } } })
  if (!bien) notFound()

  const cfg = await getConfigMensualite()
  const rows = await prisma.bien.findMany({
    where: { clientId: bien.clientId, projet: { not: null } },
    select: { projet: true },
    distinct: ['projet'],
    orderBy: { projet: 'asc' },
  })
  const projets = rows.map((r) => r.projet).filter((p) => p && p !== 'Hors projet')
  const { client, ...initial } = bien

  return (
    <>
      <div style={{ marginBottom: 18 }}>
        <Link href={`/dashboard/admin/clients/${client.id}`} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13.5, color: '#7CB8A8', textDecoration: 'none', fontWeight: 600 }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="15 18 9 12 15 6" /></svg>
          Retour à {client.societe}
        </Link>
      </div>
      <PageHeader title="Éditer le bien" subtitle={`${bien.titre} · ${client.societe}`} />
      <BienForm mode="edit" admin initial={initial} projets={projets} cfg={cfg} />
    </>
  )
}
