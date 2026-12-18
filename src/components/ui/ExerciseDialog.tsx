import { X, type LucideIcon } from 'lucide-react'
import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { meshImplicitSurface } from '../../math/geometry/implicitSurface'
import { compileSurface } from '../../math/parsers/surface'
import { useGraphStore } from '../../store/useGraphStore'
import type { PointGraphObject, SurfaceForm, SurfaceGraphObject, SurfaceMode, Vec3 } from '../../types/graph'
import { IconButton } from './IconButton'

export const ExerciseDialog = ({ title, icon: Icon, onDismiss, children }: {
  title: string; icon: LucideIcon; onDismiss: () => void; children: ReactNode
}) => {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  useEffect(() => {
    const element = ref.current
    element?.showModal()
    return () => element?.close()
  }, [])

  return (
    <dialog className="object-dialog exercise-dialog" ref={ref} aria-labelledby={titleId}
      onCancel={(event) => { event.preventDefault(); onDismiss() }}
      onKeyDown={(event) => { if (event.key === 'Escape') event.stopPropagation() }}>
      <header className="object-dialog-head">
        <span className="object-dialog-icon"><Icon size={22} aria-hidden="true" /></span>
        <h2 id={titleId}>{title}</h2>
        <IconButton label="Cerrar ventana" onClick={onDismiss}><X size={18} /></IconButton>
      </header>
      {children}
    </dialog>
  )
}

const examples: Record<SurfaceMode, string> = {
  free: 'z = sin(x) * cos(y)', quadric: 'x^2 + y^2 - z^2 = 1', cubic: 'z = x^3 - 3*x*y^2',
}

export const SurfaceEditor = ({ mode, object, onDismiss }: {
  mode: SurfaceMode; object?: SurfaceGraphObject; onDismiss: () => void
}) => {
  const saveExercise = useGraphStore((state) => state.saveExercise)
  const [coordinates, setCoordinates] = useState(object?.surface.coordinates ?? 'cartesian')
  const [equation, setEquation] = useState(object?.equation ?? '')
  const [range, setRange] = useState(String(object?.surface.range ?? 5))
  const [error, setError] = useState('')
  const example = coordinates === 'cylindrical' ? 'r = 2' : examples[mode]
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const surface: SurfaceForm = { mode, equation: equation.trim(), coordinates, range: Number(range) }
    try {
      const field = compileSurface(surface)
      if (!meshImplicitSurface(field, surface.range).length) {
        throw new Error('No se encontró una superficie visible. Revisa la ecuación o cambia el rango.')
      }
      saveExercise({ surface }, object?.id)
      onDismiss()
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : 'Revisa la ecuación.')
    }
  }

  return (
    <form className="exercise-form" onSubmit={submit} onChange={() => setError('')}>
      {mode === 'free' && (
        <label>Sistema de coordenadas
          <select value={coordinates} onChange={(event) => setCoordinates(event.target.value as SurfaceForm['coordinates'])}>
            <option value="cartesian">Cartesiano (x, y, z)</option>
            <option value="cylindrical">Cilíndrico (r, θ, z)</option>
          </select>
        </label>
      )}
      <label>Ecuación
        <input value={equation} onChange={(event) => setEquation(event.target.value)} placeholder={example} maxLength={240} spellCheck={false} autoComplete="off" />
      </label>
      <label className="range-input">Rango de la gráfica (±)
        <input type="number" min="1" max="40" step="any" value={range} onChange={(event) => setRange(event.target.value)} required />
      </label>
      {error && <p className="object-form-error" role="alert">{error}</p>}
      <footer className="object-dialog-actions">
        <button className="object-form-example" type="button" onClick={() => { setEquation(example); setError('') }}>Usar ejemplo</button>
        <button className="object-form-submit" type="submit">{object ? 'Guardar cambios' : 'Graficar'}</button>
      </footer>
    </form>
  )
}

export const PointEditor = ({ object, onDismiss }: { object?: PointGraphObject; onDismiss: () => void }) => {
  const saveExercise = useGraphStore((state) => state.saveExercise)
  const [values, setValues] = useState(object?.point.map(String) ?? ['', '', ''])
  return (
    <form className="exercise-form" onSubmit={(event) => {
      event.preventDefault()
      const point = values.map(Number) as Vec3
      if (point.every(Number.isFinite)) {
        saveExercise({ point }, object?.id)
        onDismiss()
      }
    }}>
      <div className="point-inputs">
        {['x', 'y', 'z'].map((axis, index) => (
          <label key={axis}>{axis}
            <input type="number" step="any" required value={values[index]}
              onChange={(event) => setValues(values.map((value, i) => i === index ? event.target.value : value))} />
          </label>
        ))}
      </div>
      <footer className="object-dialog-actions">
        <button className="object-form-submit" type="submit">{object ? 'Guardar cambios' : 'Graficar'}</button>
      </footer>
    </form>
  )
}
