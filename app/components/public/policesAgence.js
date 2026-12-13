// Polices proposées aux promoteurs pour leur page publique (« Ma page »).
// À importer UNIQUEMENT depuis un composant serveur (page.js) : next/font refuse d'être
// chargé dans un composant client. Les pages passent ensuite le nom de famille en prop.
// Polices hébergées par BuyMonth : aucun appel à Google depuis le navigateur du visiteur.
// preload: false : le fichier n'est téléchargé que si la page affiche cette police.
import { Inter, Poppins, Lato, Open_Sans, Raleway, Lora, Playfair_Display } from 'next/font/google'
import localFont from 'next/font/local'
import { POLICES_AGENCE } from '@/lib/themeAgence'

const inter = Inter({ subsets: ['latin'], display: 'swap', preload: false })
const poppins = Poppins({ subsets: ['latin'], display: 'swap', preload: false, weight: ['400', '500', '600', '700'] })
const lato = Lato({ subsets: ['latin'], display: 'swap', preload: false, weight: ['400', '700'] })
const openSans = Open_Sans({ subsets: ['latin'], display: 'swap', preload: false })
const raleway = Raleway({ subsets: ['latin'], display: 'swap', preload: false })
const lora = Lora({ subsets: ['latin'], display: 'swap', preload: false })
const playfair = Playfair_Display({ subsets: ['latin'], display: 'swap', preload: false })

// Aptos (Microsoft) : fichiers fournis par Valentino le 13/12/2026, hébergés à la demande de Matt.
// Seules les graisses utilisées par la page sont livrées (400, 600, 700, 800).
const aptos = localFont({
  src: [
    { path: './fonts/aptos/Aptos.ttf', weight: '400', style: 'normal' },
    { path: './fonts/aptos/Aptos-SemiBold.ttf', weight: '600', style: 'normal' },
    { path: './fonts/aptos/Aptos-Bold.ttf', weight: '700', style: 'normal' },
    { path: './fonts/aptos/Aptos-ExtraBold.ttf', weight: '800', style: 'normal' },
  ],
  display: 'swap',
  preload: false,
  fallback: ['Segoe UI', 'system-ui', 'sans-serif'],
})

const FAMILLES = {
  aptos: aptos.style.fontFamily,
  inter: inter.style.fontFamily,
  poppins: poppins.style.fontFamily,
  lato: lato.style.fontFamily,
  opensans: openSans.style.fontFamily,
  raleway: raleway.style.fontFamily,
  lora: lora.style.fontFamily,
  playfair: playfair.style.fontFamily,
}

// Liste transmissible à un composant client : { id, nom, famille }
export const POLICES = POLICES_AGENCE.map((p) => ({ ...p, famille: FAMILLES[p.id] }))

export function famillePolice(id) {
  return FAMILLES[id] || null
}
