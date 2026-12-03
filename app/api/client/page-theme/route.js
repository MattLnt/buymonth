import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { Prisma } from '@prisma/client'
import { normaliserTheme } from '@/lib/themeAgence'
import { getT } from '@/lib/i18n/server'

// Couleurs de la page publique du promoteur connecté. `reinitialiser` remet les couleurs BuyMonth.
export async function PUT(req) {
  const { t } = await getT()
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) return NextResponse.json({ error: t('Non autorisé.', 'Niet toegestaan.') }, { status: 401 })

    const client = await prisma.client.findUnique({ where: { userId: session.user.id }, select: { id: true } })
    if (!client) return NextResponse.json({ error: t('Profil introuvable.', 'Profiel niet gevonden.') }, { status: 404 })

    const b = await req.json()
    const pageTheme = b.reinitialiser ? null : normaliserTheme(b.theme)
    await prisma.client.update({ where: { id: client.id }, data: { pageTheme: pageTheme ?? Prisma.DbNull } })

    return NextResponse.json({ ok: true, theme: normaliserTheme(pageTheme) })
  } catch (e) {
    return NextResponse.json({ error: t('Erreur serveur.', 'Serverfout.') }, { status: 500 })
  }
}
