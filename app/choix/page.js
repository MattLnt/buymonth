import { redirect } from 'next/navigation'

// L'écran de choix est redevenu la page d'accueil : l'ancienne adresse y renvoie.
export default function Choix() {
  redirect('/')
}
