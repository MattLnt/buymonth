// Titre et description d'un bien dans la langue du visiteur.
// Le promoteur encode le FR (obligatoire) et, s'il le souhaite, le NL. Un visiteur
// NL voit la version NL quand elle existe, sinon le texte FR.
export function bienEnLangue(bien, lang) {
  if (!bien || lang !== 'nl') return bien
  return {
    ...bien,
    titre: bien.titreNl?.trim() || bien.titre,
    description: bien.descriptionNl?.trim() || bien.description,
  }
}
