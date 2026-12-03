import { prisma } from '@/lib/prisma'
import Mensualite from '@/app/components/Mensualite'
import { Simulateur } from '@/app/components/public/Simulateur'
import Link from 'next/link'
import { getConfigMensualite } from '@/lib/settings'
import { prixDecaisse, libellePrixPublic } from '@/lib/regime'
import { lireBienExterne } from '@/lib/bienExterne'
import { getT } from '@/lib/i18n/server'
import { bienEnLangue } from '@/lib/bienLangue'
import { libelleProvince } from '@/app/components/dashboard/libelles'

export const dynamic = 'force-dynamic'

export default async function SimulateurPage({ searchParams }) {
  const sp = await searchParams
  const { lang, t } = await getT()
  const bienId = sp.bien || null

  let bien = null
  if (bienId) {
    bien = await prisma.bien.findUnique({
      where: { id: bienId },
      select: { id: true, titre: true, titreNl: true, prixTotal: true, regime: true, mensualite: true, ville: true, province: true, images: true },
    })
    if (bien) bien = { ...bienEnLangue(bien, lang), prixDecaisse: prixDecaisse(bien.prixTotal, bien.regime) }
  }

  // Pas de bien en base : le visiteur arrive peut-être du configurateur d'un partenaire,
  // avec sa configuration dans l'URL (accord Vizion du 07/07/2026, cf. lib/bienExterne.js).
  if (!bien) bien = lireBienExterne(sp, lang)

  // Le partenaire peut imposer la durée de crédit de sa simulation ; sinon, paramètres admin.
  const cfgBase = await getConfigMensualite()
  const cfg = bien?.dureeMois ? { ...cfgBase, dureeMois: bien.dureeMois } : cfgBase

  const WRAP = { maxWidth: 1040, margin: '0 auto', padding: '0 24px' }
  const card = { background: '#fff', border: '1px solid #EEF2F7', borderRadius: 16, padding: 28 }

  // Récap du bien, cliquable vers la fiche BuyMonth ou vers la page du partenaire
  const recap = bien && (
    <div style={{ background: '#fff', border: '1px solid #EEF2F7', borderRadius: 16, overflow: 'hidden' }}>
      {!bien.externe && (
        <div style={{ height: 150, background: bien.images?.[0] ? `url(${bien.images[0]}) center/cover` : 'linear-gradient(135deg, #EEF3FA, #E3ECF5)' }} />
      )}
      <div style={{ padding: 18 }}>
        <h3 style={{ fontSize: 16, fontWeight: 700, color: '#193B5E', margin: '0 0 4px' }}>{bien.titre}</h3>
        <div style={{ fontSize: 13, color: '#8A92A6', marginBottom: 12 }}>
          {[bien.ville, libelleProvince(bien.province, lang), bien.reference && `${t('réf.', 'ref.')} ${bien.reference}`].filter(Boolean).join(', ') || t('Belgique', 'België')}
        </div>
        <Mensualite prixTotal={bien.prixTotal} regime={bien.regime} cfg={cfg} variant="card" prefix={t('À partir de', 'Vanaf')} showExemple={false} avertissement={false} />
        <div style={{ fontSize: 13, color: '#A9B0BE', marginTop: 8 }}>{t('Prix du bien : ', 'Prijs van het pand: ')}{libellePrixPublic(bien.prixTotal, bien.regime, lang)}</div>
      </div>
    </div>
  )

  return (
    <div style={{ minHeight: '100vh', background: '#EEF1F6' }}>
      {/* Hero */}
      <div style={{ background: 'linear-gradient(150deg, #16324F 0%, #1D4267 100%)', padding: '48px 0 40px', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: '-25%', right: '-5%', width: 460, height: 460, borderRadius: '50%', background: 'radial-gradient(circle, rgba(124,184,168,0.18) 0%, transparent 65%)', pointerEvents: 'none' }} />
        <div style={{ ...WRAP, position: 'relative' }}>
          <h1 style={{ fontSize: 32, fontWeight: 700, color: '#fff', margin: '0 0 8px', letterSpacing: '-0.02em' }}>
            {t('Simulez votre ', 'Bereken uw ')}<span style={{ color: '#7CB8A8' }}>{t("capacité d'emprunt", 'leencapaciteit')}</span>
          </h1>
          <p style={{ fontSize: 15.5, color: 'rgba(255,255,255,0.65)', margin: 0, maxWidth: 520, lineHeight: 1.6 }}>
            {t(
              'En quelques secondes, découvrez si ce bien correspond à votre budget — gratuitement et sans engagement.',
              'Ontdek in enkele seconden of dit pand binnen uw budget past — gratis en vrijblijvend.'
            )}
          </p>
        </div>
      </div>

      {/* Contenu */}
      <div style={{ ...WRAP, padding: '32px 24px 64px' }}>
        <div className="sim-grid" style={{ display: 'grid', gridTemplateColumns: bien ? '1fr 340px' : '1fr', gap: 28, alignItems: 'start' }}>
          <style>{`@media (max-width: 880px){ .sim-grid { grid-template-columns: 1fr !important; } }`}</style>

          {/* Formulaire */}
          <div style={card}>
            <Simulateur bien={bien} cfg={cfg} />
          </div>

          {/* Récap du bien */}
          {bien && (
            <div style={{ position: 'sticky', top: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
              {bien.externe ? (
                bien.retour ? (
                  <a href={bien.retour} target="_blank" rel="noopener noreferrer nofollow" style={{ textDecoration: 'none' }}>{recap}</a>
                ) : recap
              ) : (
                <Link href={`/biens/${bien.id}`} style={{ textDecoration: 'none' }}>{recap}</Link>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
