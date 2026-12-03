import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { syncQuantiteAbonnement } from '@/lib/facturationSync'
import { STATUTS_FACTURABLES } from '@/lib/facturation'
import { lireSaisieBien } from '@/lib/saisieBien'
import { getT } from '@/lib/i18n/server'

async function getClient() {
  const session = await getServerSession(authOptions)
  if (!session) return null
  return prisma.client.findUnique({ where: { userId: session.user.id } })
}

export async function POST(req) {
  const { t } = await getT()
  try {
    const client = await getClient()
    if (!client) return NextResponse.json({ error: t('Non autorisé.', 'Niet toegestaan.') }, { status: 401 })

    const saisie = await lireSaisieBien(await req.json(), t)
    if (saisie.erreur) return NextResponse.json({ error: saisie.erreur }, { status: 400 })

    const bien = await prisma.bien.create({ data: { clientId: client.id, ...saisie.data } })

    // Nouveau bien facturable → répercute la quantité sur l'abonnement
    await syncQuantiteAbonnement(client.id)

    return NextResponse.json({ ok: true, bien })
  } catch (e) {
    return NextResponse.json({ error: t('Erreur serveur.', 'Serverfout.') }, { status: 500 })
  }
}

export async function PUT(req) {
  const { t } = await getT()
  try {
    const client = await getClient()
    if (!client) return NextResponse.json({ error: t('Non autorisé.', 'Niet toegestaan.') }, { status: 401 })

    const b = await req.json()
    if (!b.id) return NextResponse.json({ error: t('ID manquant.', 'ID ontbreekt.') }, { status: 400 })

    const existing = await prisma.bien.findUnique({ where: { id: b.id } })
    if (!existing || existing.clientId !== client.id) {
      return NextResponse.json({ error: t('Bien introuvable.', 'Pand niet gevonden.') }, { status: 404 })
    }

    const saisie = await lireSaisieBien(b, t, existing)
    if (saisie.erreur) return NextResponse.json({ error: saisie.erreur }, { status: 400 })

    const bien = await prisma.bien.update({ where: { id: b.id }, data: saisie.data })

    // Si le statut a changé, la quantité facturée peut changer → synchro
    if (bien.statut !== existing.statut) {
      await syncQuantiteAbonnement(client.id)
    }

    return NextResponse.json({ ok: true, bien })
  } catch (e) {
    return NextResponse.json({ error: t('Erreur serveur.', 'Serverfout.') }, { status: 500 })
  }
}

export async function DELETE(req) {
  const { t } = await getT()
  try {
    const client = await getClient()
    if (!client) return NextResponse.json({ error: t('Non autorisé.', 'Niet toegestaan.') }, { status: 401 })

    const { searchParams } = new URL(req.url)
    const id = searchParams.get('id')
    if (!id) return NextResponse.json({ error: t('ID manquant.', 'ID ontbreekt.') }, { status: 400 })

    const existing = await prisma.bien.findUnique({ where: { id } })
    if (!existing || existing.clientId !== client.id) {
      return NextResponse.json({ error: t('Bien introuvable.', 'Pand niet gevonden.') }, { status: 404 })
    }

    await prisma.bien.delete({ where: { id } })

    // Un bien facturable (ACTIF ou OPTION) supprimé réduit la quantité facturée
    if (STATUTS_FACTURABLES.includes(existing.statut)) {
      await syncQuantiteAbonnement(client.id)
    }

    return NextResponse.json({ ok: true })
  } catch (e) {
    return NextResponse.json({ error: t('Erreur serveur.', 'Serverfout.') }, { status: 500 })
  }
}
