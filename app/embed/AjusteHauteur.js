'use client'

import { useEffect } from 'react'

// Envoie la hauteur réelle du widget à la page qui l'affiche, pour que l'iframe prenne
// exactement la bonne hauteur (le bandeau change de hauteur selon la largeur disponible).
// La page du promoteur l'applique grâce au petit script livré avec le code d'intégration.
export function AjusteHauteur() {
  useEffect(() => {
    if (window.parent === window) return
    const envoyer = () => {
      const hauteur = Math.ceil(document.documentElement.getBoundingClientRect().height)
      window.parent.postMessage({ type: 'buymonth-hauteur', hauteur }, '*')
    }
    envoyer()
    const ro = new ResizeObserver(envoyer)
    ro.observe(document.body)
    return () => ro.disconnect()
  }, [])
  return null
}
