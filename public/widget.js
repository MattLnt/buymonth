/*
 * BuyMonth — widget à coller sur le site d'un promoteur, en une ligne :
 *   <script src="https://buymonth.be/widget.js" data-bien="…" data-format="bandeau" async></script>
 *
 * Le script place le widget à l'endroit exact où il est collé, dans une iframe servie par
 * BuyMonth (/embed/badge), et règle sa hauteur sur son contenu, y compris quand la largeur
 * change (mobile, redimensionnement). Plusieurs widgets peuvent cohabiter sur une même page.
 * Aucune dépendance, aucun cookie, compatible avec les navigateurs actuels.
 */
(function () {
  'use strict'

  // Réglages acceptés (data-*), recopiés tels quels dans l'adresse de l'iframe
  var CLES = ['bien', 'format', 'theme', 'premium', 'lang', 'primaire', 'accent', 'fond', 'ctitre', 'cmentions', 'ccredit', 'logo']
  var HAUTEUR_MIN = 40
  var HAUTEUR_MAX = 1200

  var global = (window.__buymonthWidget = window.__buymonthWidget || { iframes: [], ecoute: false })

  // Une seule écoute pour toute la page : chaque iframe annonce sa hauteur, on ne croit
  // que les messages venus de BuyMonth et d'une iframe créée par ce script.
  if (!global.ecoute) {
    global.ecoute = true
    window.addEventListener('message', function (e) {
      var d = e.data
      if (!d || d.type !== 'buymonth-hauteur' || typeof d.hauteur !== 'number') return
      for (var i = 0; i < global.iframes.length; i++) {
        var f = global.iframes[i]
        if (f.contentWindow === e.source && e.origin === f.getAttribute('data-origine')) {
          var h = Math.max(HAUTEUR_MIN, Math.min(HAUTEUR_MAX, Math.ceil(d.hauteur)))
          if (f.style.height !== h + 'px') f.style.height = h + 'px'
          return
        }
      }
    })
  }

  function installer(script) {
    if (!script || script.getAttribute('data-buymonth-pret')) return
    script.setAttribute('data-buymonth-pret', '1')

    var origine
    try { origine = new URL(script.src, window.location.href).origin } catch (err) { return }

    var params = new URLSearchParams()
    for (var i = 0; i < CLES.length; i++) {
      var v = script.getAttribute('data-' + CLES[i])
      if (v !== null && v !== '') params.set(CLES[i], v)
    }
    if (!params.get('bien')) return

    var bandeau = params.get('format') === 'bandeau'
    var f = document.createElement('iframe')
    f.src = origine + '/embed/badge?' + params.toString()
    f.title = params.get('lang') === 'nl' ? 'Maandbedrag BuyMonth' : 'Mensualité BuyMonth'
    f.loading = 'lazy'
    f.referrerPolicy = 'no-referrer'
    f.setAttribute('scrolling', 'no')
    f.setAttribute('data-origine', origine)
    // Hauteur de départ proche du résultat, corrigée dès que le contenu s'annonce
    f.style.cssText = 'display:block;border:0;overflow:hidden;background:transparent;'
      + (bandeau ? 'width:100%;height:190px;' : 'width:344px;max-width:100%;height:312px;')

    // À la fin du chargement, on redemande la hauteur (au cas où l'annonce serait arrivée trop tôt)
    f.addEventListener('load', function () {
      try { f.contentWindow.postMessage({ type: 'buymonth-ping' }, origine) } catch (err) {}
    })

    global.iframes.push(f)
    script.parentNode.insertBefore(f, script.nextSibling)
  }

  // Le script en cours d'exécution, plus ceux de la page qui n'auraient pas encore été traités
  installer(document.currentScript)
  var tous = document.querySelectorAll('script[src*="/widget.js"][data-bien]')
  for (var j = 0; j < tous.length; j++) installer(tous[j])
})()
