import { Braces, CircleDot, Ellipsis, FunctionSquare, Layers2, Pencil } from 'lucide-react'
import { useState } from 'react'
import { formFromObject } from '../../math/geometry/objectForms'
import { useGraphStore } from '../../store/useGraphStore'
import type { QuickTool, QuickTools } from '../../types/graph'
import { ExerciseDialog, PointEditor, SurfaceEditor } from './ExerciseDialog'
import { IconButton } from './IconButton'
import { ObjectFormDialog } from './ObjectFormDialog'
import { emptyForm, shapeOptions, shapeTypes } from './objectFormOptions'

const tools = {
  ...shapeOptions,
  free: { name: 'Ecuación libre', icon: FunctionSquare },
  quadric: { name: 'Cuádrica', icon: Layers2 },
  cubic: { name: 'Cúbica', icon: Braces },
  point: { name: 'Punto', icon: CircleDot },
}

const extraTools = ['quadric', 'cubic', 'point'] as const
const slots = [0, 1, 2] as const

export const ObjectCreation = () => {
  const [choice, setChoice] = useState<QuickTool | 'settings' | 'more' | null>(null)
  const quickTools = useGraphStore((state) => state.quickTools)
  const setQuickTools = useGraphStore((state) => state.setQuickTools)
  const editing = useGraphStore((state) => state.objects.find((object) => object.id === state.editingId))
  const setEditing = useGraphStore((state) => state.setEditing)
  const [draft, setDraft] = useState<QuickTools>(quickTools)
  const active = editing?.type === 'surface' ? editing.surface.mode : editing?.type ?? choice
  const dismiss = () => {
    setChoice(null)
    if (editing) setEditing(null)
  }

  return (
    <section className="object-creation quick-dock" aria-label="Añadir objeto">
      <div className="quick-dock-head">
        <h2>Nuevos objetos</h2>
        <IconButton label="Editar accesos rápidos" aria-haspopup="dialog" onClick={() => { setDraft(quickTools); setChoice('settings') }}>
          <Pencil size={15} aria-hidden="true" />
        </IconButton>
      </div>
      <div className="quick-dock-actions">
        <div className="shape-buttons">
          {quickTools.map((tool, index) => {
            const { name, icon: Icon } = tools[tool]
            return (
              <button key={index} type="button" data-shape={tool} aria-haspopup="dialog" onClick={() => setChoice(tool)}>
                <Icon size={20} aria-hidden="true" />
                <span>{name}</span>
              </button>
            )
          })}
        </div>
        <div className="quick-dock-more">
          <button type="button" aria-haspopup="dialog" onClick={() => setChoice('free')}><FunctionSquare size={17} aria-hidden="true" /> Ecuación libre</button>
          <button type="button" aria-haspopup="dialog" onClick={() => setChoice('more')}><Ellipsis size={18} aria-hidden="true" /> Más formas</button>
        </div>
      </div>
      {active === 'settings' && (
        <ExerciseDialog title="Editar tres accesos rápidos" icon={Pencil} onDismiss={dismiss}>
          <form className="exercise-form" onSubmit={(event) => { event.preventDefault(); setQuickTools(draft); dismiss() }}>
            {slots.map((index) => (
              <label key={index}>Acceso {index + 1}
                <select value={draft[index]} onChange={(event) => {
                  const next: QuickTools = [...draft]
                  const value = event.target.value as QuickTool
                  const other = next.indexOf(value)
                  if (other >= 0) next[other] = next[index]
                  next[index] = value
                  setDraft(next)
                }}>
                  {Object.entries(tools).map(([id, { name }]) => <option key={id} value={id}>{name}</option>)}
                </select>
              </label>
            ))}
            <footer className="object-dialog-actions">
              <button type="button" className="object-form-example" onClick={() => setDraft(['line', 'plane', 'sphere'])}>Restaurar</button>
              <button type="submit" className="object-form-submit">Guardar accesos</button>
            </footer>
          </form>
        </ExerciseDialog>
      )}
      {active === 'more' && (
        <ExerciseDialog title="Más formas" icon={Ellipsis} onDismiss={dismiss}>
          <div className="shape-buttons extra-shapes">
            {[...extraTools, ...shapeTypes.filter((tool) => !quickTools.includes(tool))].map((tool) => {
              const { name, icon: Icon } = tools[tool]
              return <button key={tool} type="button" onClick={() => setChoice(tool)}><Icon size={23} aria-hidden="true" />{name}</button>
            })}
          </div>
        </ExerciseDialog>
      )}
      {(active === 'line' || active === 'plane' || active === 'sphere') && (
        <ObjectFormDialog key={editing?.id ?? active} type={active} objectId={editing?.id}
          initialForm={editing && editing.type !== 'point' && editing.type !== 'surface'
            ? formFromObject(editing) : emptyForm(shapeOptions[active].modes[0])}
          onDismiss={dismiss} />
      )}
      {active === 'point' && (
        <ExerciseDialog key={editing?.id ?? active} title={editing ? 'Editar punto' : 'Crear punto'} icon={CircleDot} onDismiss={dismiss}>
          <PointEditor object={editing?.type === 'point' ? editing : undefined} onDismiss={dismiss} />
        </ExerciseDialog>
      )}
      {(active === 'free' || active === 'quadric' || active === 'cubic') && (
        <ExerciseDialog key={editing?.id ?? active} title={tools[active].name} icon={tools[active].icon} onDismiss={dismiss}>
          <SurfaceEditor mode={active} object={editing?.type === 'surface' ? editing : undefined} onDismiss={dismiss} />
        </ExerciseDialog>
      )}
    </section>
  )
}
