import { ChevronDown, X } from 'lucide-react'
import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { buildObjectDefinition } from '../../math/geometry/objectForms'
import { useGraphStore } from '../../store/useGraphStore'
import type { FormMode, GraphObjectType, ObjectForm } from '../../types/graph'
import { IconButton } from './IconButton'
import { emptyForm, formOptions, shapeOptions } from './objectFormOptions'

interface Props {
  type: GraphObjectType
  initialForm: ObjectForm
  objectId?: string
  onDismiss: () => void
}

export const ObjectFormDialog = ({ type, initialForm, objectId, onDismiss }: Props) => {
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const [mode, setMode] = useState(initialForm.mode)
  const [drafts, setDrafts] = useState<Partial<Record<FormMode, string[]>>>(() => ({ [initialForm.mode]: initialForm.values }))
  const [submitted, setSubmitted] = useState(false)
  const saveObjectForm = useGraphStore((state) => state.saveObjectForm)
  const { name, icon: Icon, modes } = shapeOptions[type]
  const option = formOptions[mode]
  const values = drafts[mode] ?? emptyForm(mode).values
  const form: ObjectForm = { mode, values }
  const validation = (() => {
    if (values.some((value) => !value.trim())) return { equation: '', error: 'Completa todos los campos.' }
    try {
      return { equation: buildObjectDefinition(form).equation, error: '' }
    } catch (error) {
      return { equation: '', error: error instanceof Error ? error.message : 'Revisa los datos.' }
    }
  })()

  useEffect(() => {
    const element = dialog.current
    element?.showModal()
    return () => element?.close()
  }, [])

  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitted(true)
    if (validation.error) return
    saveObjectForm(form, objectId)
    dialog.current?.close()
    onDismiss()
  }

  const dismiss = () => {
    dialog.current?.close()
    onDismiss()
  }

  const changeMode = (next: FormMode) => {
    if (!drafts[next] && [mode, next].every((item) => item === 'line-parametric' || item === 'line-continuous')) {
      setDrafts((current) => ({ ...current, [next]: values }))
    }
    setSubmitted(false)
    setMode(next)
  }

  const error = submitted || values.every((value) => value.trim()) ? validation.error : ''

  return (
    <dialog
      ref={dialog}
      className="object-dialog"
      aria-labelledby={titleId}
      data-shape={type}
      onCancel={(event) => { event.preventDefault(); dismiss() }}
      onKeyDown={(event) => { if (event.key === 'Escape') event.stopPropagation() }}
    >
      <form onSubmit={save}>
        <header className="object-dialog-head">
          <span className="object-dialog-icon"><Icon size={22} aria-hidden="true" /></span>
          <h2 id={titleId}>{objectId ? `Editar ${name.toLowerCase()}` : `Crear ${name.toLowerCase()}`}</h2>
          <IconButton label="Cerrar formulario" onClick={dismiss}><X size={19} /></IconButton>
        </header>
        <label className="object-form-mode">
          Forma
          <span className="object-form-select">
            <select value={mode} onChange={(event) => changeMode(event.target.value as FormMode)} autoFocus>
              {modes.map((item) => <option value={item} key={item}>{formOptions[item].name}</option>)}
            </select>
            <ChevronDown size={16} aria-hidden="true" />
          </span>
        </label>
        <p className="object-form-template">{option.template}</p>
        <div className="object-form-groups">
          {option.groups.map((group, groupIndex) => {
            const offset = option.groups.slice(0, groupIndex).reduce((total, item) => total + item.labels.length, 0)
            return (
              <fieldset key={`${mode}-${group.name}`}>
                <legend>{group.name}</legend>
                <div className="object-form-fields" style={{ gridTemplateColumns: `repeat(${group.labels.length}, minmax(0, 1fr))` }}>
                  {group.labels.map((label, index) => {
                    const fieldIndex = offset + index
                    return (
                      <label key={label}>
                        {label}
                        <input
                          type="text"
                          inputMode="decimal"
                          autoComplete="off"
                          value={values[fieldIndex]}
                          aria-label={`${group.name} ${label}`}
                          placeholder={option.example[fieldIndex]}
                          onChange={(event) => {
                            const updated = [...values]
                            updated[fieldIndex] = event.target.value
                            setDrafts((current) => ({ ...current, [mode]: updated }))
                          }}
                        />
                      </label>
                    )
                  })}
                </div>
              </fieldset>
            )
          })}
        </div>
        <div className="object-form-feedback" aria-live="polite">
          {error
            ? <p className="object-form-error">{error}</p>
            : validation.equation && <p className="object-form-equation">{validation.equation}</p>}
        </div>
        <footer className="object-dialog-actions">
          {!objectId && <button type="button" className="object-form-example" onClick={() => setDrafts((current) => ({ ...current, [mode]: option.example }))}>Usar ejemplo</button>}
          <button type="submit" className="object-form-submit">{objectId ? 'Guardar cambios' : 'Graficar'}</button>
        </footer>
      </form>
    </dialog>
  )
}
