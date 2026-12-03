import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { syncQuantiteAbonnement } from '@/lib/facturationSync'
import { STATUTS_FACTURABLES } from '@/lib/facturation'
import { lireSaisieBien } from '@/lib/saisieBien'
import { makeT } from '@/lib/i18n/config'

// Modification et suppression d'un bien par l'admin BuyMonth, pour le compte du promoteur.
// Même validation et même synchro de facturation que côté promoteur (/api/biens).

const t = makeT('fr')

async function estAdmin() {
  const session = await getServerSession(authOptions)
  return session?.user?.role === 'ADMIN'
}

export async function PUT(req, { params }) {
  try {
    if (!(await estAdmin())) return NextResponse.json({ error: 'Non autorisé.' }, { status: 403 })
    const { id } = await params

    const existing = await prisma.bien.findUnique({ where: { id } })
    if (!existing) return NextResponse.json({ error: 'Bien introuvable.' }, { status: 404 })

    const saisie = await lireSaisieBien(await req.json(), t, existing)
    if (saisie.erreur) return NextResponse.json({ error: saisie.erreur }, { status: 400 })

    const bien = await prisma.bien.update({ where: { id }, data: saisie.data })

    if (bien.statut !== existing.statut) {
      await syncQuantiteAbonnement(existing.clientId)
    }

    return NextResponse.json({ ok: true, bien })
  } catch (e) {
    return NextResponse.json({ error: 'Erreur serveur.' }, { status: 500 })
  }
}

export async function DELETE(req, { params }) {
  try {
    if (!(await estAdmin())) return NextResponse.json({ error: 'Non autorisé.' }, { status: 403 })
    const { id } = await params

    const existing = await prisma.bien.findUnique({ where: { id } })
    if (!existing) return NextResponse.json({ error: 'Bien introuvable.' }, { status: 404 })

    await prisma.bien.delete({ where: { id } })

    if (STATUTS_FACTURABLES.includes(existing.statut)) {
      await syncQuantiteAbonnement(existing.clientId)
    }

    return NextResponse.json({ ok: true })
  } catch (e) {
    return NextResponse.json({ error: 'Erreur serveur.' }, { status: 500 })
  }
}
