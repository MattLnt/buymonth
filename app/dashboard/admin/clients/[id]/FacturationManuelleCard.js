'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ConfirmModal } from '@/app/components/dashboard/ConfirmModal'

// Facturation manuelle : le promoteur est facturé par BuyMonth hors plateforme
// (virement), sans carte ni abonnement Stripe. Ses biens sont en ligne tant que
// l'interrupteur reste actif.
export function FacturationManuelleCard({ client }) {
  const router = useRouter()
  const [actif, setActif] = useState(!!client.facturationManuelle)
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState('')
  const [confirmOpen, setConfirmOpen] = useState(false)
  const aStripe = client.subStatus === 'active' || client.subStatus === 'trialing' || client.subStatus === 'past_due'

  async function basculer() {
    setSaving(true); setMsg('')
    try {
      const res = await fetch(`/api/admin/clients/${client.id}/facturation-manuelle`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ actif: !actif }),
      })
      const data = await res.json()
      if (!res.ok) { setMsg(data.error || 'Erreur.'); setSaving(false); return }
      setActif(data.client.facturationManuelle)
      setMsg(data.client.facturationManuelle ? 'Facturation manuelle activée ✓' : 'Facturation manuelle désactivée.')
      setConfirmOpen(false)
      router.refresh()
    } catch {
      setMsg('Erreur réseau.')
    }
    setSaving(false)
  }

  return (
    <div style={{ background: '#fff', border: '1px solid #EEF2F7', borderRadius: 16, padding: 24, marginBottom: 22 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
        <h3 style={{ fontSize: 15.5, fontWeight: 700, color: '#193B5E', margin: 0 }}>Facturation manuelle</h3>
        {actif && (
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '4px 10px', borderRadius: 20, fontSize: 11, fontWeight: 600, color: '#249E7C', background: 'rgba(36,158,124,0.12)' }}>
            <span style={{ width: 5, height: 5, borderRadius: '50%', background: '#249E7C' }} />
            Active
          </span>
        )}
      </div>
      <p style={{ fontSize: 13, color: '#8A92A6', margin: '0 0 18px', lineHeight: 1.5 }}>
        Le promoteur n'a pas à encoder de carte : BuyMonth le facture hors plateforme. Il a accès à tout son espace et ses biens actifs sont en ligne tant que la facturation manuelle reste active.
      </p>

      {aStripe && !actif && (
        <p style={{ fontSize: 12.5, color: '#8A6D1B', margin: '0 0 14px', lineHeight: 1.5 }}>
          Ce promoteur a déjà un abonnement par carte. Activer la facturation manuelle ne l'arrête pas : pensez à le résilier pour ne pas le facturer deux fois.
        </p>
      )}

      {msg && <div style={{ fontSize: 13, fontWeight: 600, color: msg.includes('✓') ? '#249E7C' : '#8A92A6', marginBottom: 14 }}>{msg}</div>}

      <button onClick={() => setConfirmOpen(true)} disabled={saving} style={actif
        ? { width: '100%', padding: '11px', borderRadius: 10, background: 'transparent', color: '#E5484D', border: '1.5px solid #F5D0D0', fontSize: 13.5, fontWeight: 600, cursor: saving ? 'wait' : 'pointer' }
        : { width: '100%', padding: '12px', borderRadius: 10, background: '#193B5E', color: '#fff', border: 'none', fontSize: 14, fontWeight: 700, cursor: saving ? 'wait' : 'pointer' }}>
        {saving ? 'Enregistrement...' : actif ? 'Désactiver la facturation manuelle' : 'Activer la facturation manuelle'}
      </button>

      <ConfirmModal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={basculer}
        loading={saving}
        danger={actif}
        title={actif ? 'Désactiver la facturation manuelle ?' : 'Activer la facturation manuelle ?'}
        message={actif
          ? "Sans abonnement par carte, les biens de ce promoteur et sa page ne seront plus visibles sur BuyMonth."
          : "Les biens actifs de ce promoteur et sa page seront visibles sur BuyMonth, sans carte. Vous le facturez hors plateforme."}
        confirmLabel={actif ? 'Désactiver' : 'Activer'}
      />
    </div>
  )
}
