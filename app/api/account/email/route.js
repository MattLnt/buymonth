import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'
import { getT } from '@/lib/i18n/server'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// Changement de l'e-mail de connexion par l'utilisateur lui-même.
// Le mot de passe actuel est demandé : une session restée ouverte ne suffit pas.
export async function POST(req) {
  const { t } = await getT()
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) return NextResponse.json({ error: t('Non autorisé.', 'Niet toegestaan.') }, { status: 401 })

    const { nouvelEmail, motDePasse } = await req.json()
    const email = (nouvelEmail || '').trim().toLowerCase()
    if (!EMAIL_RE.test(email) || email.length > 254) {
      return NextResponse.json({ error: t('Adresse e-mail invalide.', 'Ongeldig e-mailadres.') }, { status: 400 })
    }

    const user = await prisma.user.findUnique({ where: { id: session.user.id } })
    if (!user) return NextResponse.json({ error: t('Utilisateur introuvable.', 'Gebruiker niet gevonden.') }, { status: 404 })

    if (!motDePasse || motDePasse.length > 72 || !(await bcrypt.compare(motDePasse, user.password))) {
      return NextResponse.json({ error: t('Mot de passe actuel incorrect.', 'Huidig wachtwoord onjuist.') }, { status: 400 })
    }
    if (email === user.email) {
      return NextResponse.json({ error: t('C\'est déjà votre adresse de connexion.', 'Dit is al uw login-e-mailadres.') }, { status: 400 })
    }

    const existe = await prisma.user.findUnique({ where: { email }, select: { id: true } })
    if (existe) {
      return NextResponse.json({ error: t('Cette adresse est déjà utilisée par un autre compte.', 'Dit adres wordt al door een ander account gebruikt.') }, { status: 409 })
    }

    await prisma.user.update({ where: { id: user.id }, data: { email } })
    return NextResponse.json({ ok: true, email })
  } catch (e) {
    return NextResponse.json({ error: t('Erreur serveur.', 'Serverfout.') }, { status: 500 })
  }
}
