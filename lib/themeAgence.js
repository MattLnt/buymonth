// Couleurs du haut de la page publique d'un promoteur (/agences/[slug]).
// Le promoteur les règle dans « Ma page » ; sans réglage, on garde les couleurs BuyMonth.

export const THEME_BUYMONTH = {
  mode: 'degrade', // 'uni' ou 'degrade'
  fond1: '#16324F',
  fond2: '#1D4267',
  texte: '#FFFFFF',
  accent: '#7CB8A8',
}

// Quelques ambiances prêtes à l'emploi, que le promoteur peut ensuite ajuster
export const THEMES_PROPOSES = [
  { nom: 'BuyMonth', ...THEME_BUYMONTH },
  { nom: 'Nuit', mode: 'degrade', fond1: '#111827', fond2: '#374151', texte: '#FFFFFF', accent: '#F59E0B' },
  { nom: 'Forêt', mode: 'degrade', fond1: '#14532D', fond2: '#2F7D4F', texte: '#FFFFFF', accent: '#BBF7D0' },
  { nom: 'Bordeaux', mode: 'degrade', fond1: '#5B1A2E', fond2: '#8C2F4A', texte: '#FFFFFF', accent: '#F4C7A1' },
  { nom: 'Océan', mode: 'degrade', fond1: '#0C4A6E', fond2: '#0E7490', texte: '#FFFFFF', accent: '#A5F3FC' },
  { nom: 'Clair', mode: 'uni', fond1: '#F4F1EA', fond2: '#E7E1D3', texte: '#1F2937', accent: '#B45309' },
]

const HEX = /^#[0-9A-Fa-f]{6}$/

// Nettoie un thème reçu (formulaire ou base) : toute valeur invalide reprend la valeur BuyMonth.
export function normaliserTheme(brut) {
  const b = brut && typeof brut === 'object' ? brut : {}
  const couleur = (v, defaut) => (typeof v === 'string' && HEX.test(v) ? v.toUpperCase() : defaut)
  return {
    mode: b.mode === 'uni' ? 'uni' : 'degrade',
    fond1: couleur(b.fond1, THEME_BUYMONTH.fond1),
    fond2: couleur(b.fond2, THEME_BUYMONTH.fond2),
    texte: couleur(b.texte, THEME_BUYMONTH.texte),
    accent: couleur(b.accent, THEME_BUYMONTH.accent),
  }
}

export function fondTheme(theme) {
  return theme.mode === 'uni' ? theme.fond1 : `linear-gradient(150deg, ${theme.fond1} 0%, ${theme.fond2} 100%)`
}

// #RRGGBB + opacité → rgba(), pour les textes secondaires et les halos
export function rgba(hex, alpha) {
  const n = parseInt(hex.slice(1), 16)
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`
}
