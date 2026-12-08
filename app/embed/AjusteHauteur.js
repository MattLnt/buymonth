'use client'

import { useEffect, useRef } from 'react'

// Entoure le widget et annonce sa hauteur réelle à la page qui l'affiche (public/widget.js,
// ou l'ancien code iframe + script), pour que l'iframe prenne exactement la bonne hauteur.
// On mesure le bloc du widget, pas la page : la hauteur ne dépend jamais de celle de l'iframe,
// donc aucun risque de boucle où le widget grandirait sans fin.
export function AjusteHauteur({ children }) {
  const ref = useRef(null)

  useEffect(() => {
    if (window.parent === window || !ref.current) return
    let derniere = 0
    const envoyer = (force) => {
      const el = ref.current
      if (!el) return
      const hauteur = Math.ceil(el.getBoundingClientRect().height)
      if (!force && hauteur === derniere) return
      derniere = hauteur
      window.parent.postMessage({ type: 'buymonth-hauteur', hauteur }, '*')
    }
    envoyer(true)
    const ro = new ResizeObserver(() => envoyer(false))
    ro.observe(ref.current)
    // La page parente peut redemander la hauteur (fin de chargement de l'iframe)
    const surMessage = (e) => { if (e.source === window.parent && e.data?.type === 'buymonth-ping') envoyer(true) }
    window.addEventListener('message', surMessage)
    // Polices et logo chargés après coup
    window.addEventListener('load', () => envoyer(false))
    return () => { ro.disconnect(); window.removeEventListener('message', surMessage) }
  }, [])

  return <div ref={ref} style={{ display: 'flow-root' }}>{children}</div>
}
