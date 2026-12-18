import { Eye, EyeOff, Pencil, Trash2 } from 'lucide-react'
import { useGraphStore } from '../../store/useGraphStore'
import { IconButton } from './IconButton'

export const ObjectList = () => {
  const objects = useGraphStore((state) => state.objects)
  const selectedId = useGraphStore((state) => state.selectedId)
  const select = useGraphStore((state) => state.select)
  const toggle = useGraphStore((state) => state.toggleObject)
  const remove = useGraphStore((state) => state.removeObject)
  const edit = useGraphStore((state) => state.setEditing)
  return (
    <section className="object-list-section">
      <div className="section-kicker">ESCENA <span>{objects.length.toString().padStart(2, '0')}</span></div>
      <div className="object-list">
        {objects.map((object) => (
          <div key={object.id} className={`object-row ${selectedId === object.id ? 'selected' : ''} ${!object.visible ? 'hidden-object' : ''}`} onClick={() => select(object.id)}>
            <span className="color-dot" style={{ background: object.color, boxShadow: selectedId === object.id ? `0 0 10px ${object.color}` : 'none' }} />
            <div className="object-copy"><strong>{object.name}</strong><span>{object.equation.replace(/\n/g, ' · ')}</span></div>
            <div className="row-actions" onClick={(event) => event.stopPropagation()}>
              <IconButton label={object.visible ? 'Ocultar' : 'Mostrar'} onClick={() => toggle(object.id)}>{object.visible ? <Eye size={14} /> : <EyeOff size={14} />}</IconButton>
              <IconButton label={`Editar ${object.name}`} aria-haspopup="dialog" onClick={() => edit(object.id)}><Pencil size={13} /></IconButton>
              <IconButton label="Eliminar" className="danger" onClick={() => remove(object.id)}><Trash2 size={13} /></IconButton>
            </div>
          </div>
        ))}
        {!objects.length && <div className="empty-list">La escena está vacía</div>}
      </div>
    </section>
  )
}
