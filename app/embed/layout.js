export const metadata = {
  title: 'BuyMonth Badge',
}

export default function EmbedLayout({ children }) {
  return (
    <div style={{ margin: 0, padding: 0, background: 'transparent' }}>
      {/* Fond transparent : le widget se pose sur la couleur du site du promoteur */}
      <style>{'html, body { background: transparent !important; margin: 0; }'}</style>
      {children}
    </div>
  )
}