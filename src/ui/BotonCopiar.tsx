import { useState } from 'react'

export function BotonCopiar({ texto, etiqueta = 'Copiar' }: { texto: string; etiqueta?: string }) {
  const [estado, setEstado] = useState<'listo' | 'copiado' | 'error'>('listo')
  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(texto)
      setEstado('copiado')
    } catch {
      setEstado('error')
    }
    setTimeout(() => setEstado('listo'), 2000)
  }
  return (
    <div className="copiar">
      <button type="button" className="btn btn-primario" onClick={copiar}>
        {etiqueta}
      </button>
      {estado === 'copiado' && <span role="status">Copiado</span>}
      {estado === 'error' && <span role="status">No se pudo copiar: seleccione el texto</span>}
      <code className="texto-ficha">{texto}</code>
    </div>
  )
}
