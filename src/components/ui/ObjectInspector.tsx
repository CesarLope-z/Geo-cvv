import { X } from 'lucide-react'
import { useGraphStore } from '../../store/useGraphStore'
import { formatNumber, formatVec } from '../../utils/format'

const Intersections = ({ items }: { items: { axis: string; points: [number, number, number][] }[] }) => (
  <>{items.length ? items.map((item) => <div key={item.axis} className="data-row"><span>{item.axis.toUpperCase()}</span><strong>{item.points.map(formatVec).join('  /  ')}</strong></div>) : <div className="data-row"><span>Ejes</span><strong>Sin cortes</strong></div>}</>
)

export const ObjectInspector = () => {
  const selectedId = useGraphStore((state) => state.selectedId)
  const object = useGraphStore((state) => state.objects.find((item) => item.id === selectedId))
  const select = useGraphStore((state) => state.select)
  const patch = useGraphStore((state) => state.patchObject)
  if (!object) return null
  return (
    <aside className="inspector">
      <div className="inspector-head">
        <div><span className="color-dot" style={{ background: object.color }} /><strong>{object.name}</strong><small>{object.type}</small></div>
        <button onClick={() => select(null)} title="Cerrar" aria-label="Cerrar"><X size={15} /></button>
      </div>
      <p className="inspector-equation">{object.equation}</p>
      <div className="control-row">
        <label>Color <input type="color" value={object.color} onChange={(event) => patch(object.id, { color: event.target.value })} /></label>
        <label>Opacidad <input type="range" min="0.08" max="0.9" step="0.01" value={object.opacity} onChange={(event) => patch(object.id, { opacity: Number(event.target.value) })} /></label>
        <output>{Math.round(object.opacity * 100)}%</output>
      </div>
      <div className="geometry-data">
        {object.type === 'sphere' && <>
          <div className="data-row"><span>Centro</span><strong>{formatVec(object.center)}</strong></div>
          <div className="data-row"><span>Radio</span><strong>{formatNumber(object.radius)}</strong></div>
          <Intersections items={object.intersections} />
        </>}
        {object.type === 'plane' && <>
          <div className="data-row"><span>Normal</span><strong>{formatVec(object.normal)}</strong></div>
          <div className="data-row"><span>Punto</span><strong>{formatVec(object.point)}</strong></div>
          <div className="data-row"><span>Norm.</span><strong>{object.normalizedEquation}</strong></div>
          <Intersections items={object.intercepts} />
          <div className="size-control"><span>Tamaño</span><input type="range" min="6" max="36" step="1" value={object.size} onChange={(event) => patch(object.id, { size: Number(event.target.value) })} /></div>
        </>}
        {object.type === 'line' && <>
          <div className="data-row"><span>Origen</span><strong>{formatVec(object.point)}</strong></div>
          <div className="data-row"><span>Director</span><strong>{formatVec(object.direction)}</strong></div>
          <div className="data-row wide"><span>Param.</span><strong>{object.parametricEquation}</strong></div>
        </>}
        {object.type === 'point' && <div className="data-row"><span>Punto</span><strong>{formatVec(object.point)}</strong></div>}
        {object.type === 'surface' && <>
          <div className="data-row"><span>Sistema</span><strong>{object.surface.coordinates === 'cylindrical' ? 'Cilíndrico' : 'Cartesiano'}</strong></div>
          <div className="data-row"><span>Rango</span><strong>±{object.surface.range}</strong></div>
        </>}
      </div>
      {object.type !== 'point' && <div className="inspector-tip"><span /> Haz clic otra vez sobre el objeto para marcar un punto</div>}
    </aside>
  )
}
