import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// Active ou coupe la facturation manuelle d'un promoteur (facturé hors plateforme).
export async function PUT(req, { params }) {
  const session = await getServerSession(authOptions)
  if (session?.user?.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Non autorisé.' }, { status: 403 })
  }
  try {
    const { id } = await params
    const { actif } = await req.json()
    const client = await prisma.client.update({
      where: { id },
      data: { facturationManuelle: !!actif },
      select: { id: true, facturationManuelle: true },
    })
    return NextResponse.json({ ok: true, client })
  } catch (e) {
    return NextResponse.json({ error: 'Erreur serveur.' }, { status: 500 })
  }
}
