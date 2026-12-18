import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { CameraView, DisplaySettings, GraphObject, GraphObjectType, ObjectForm, PointMarkerData, QuickTools, SurfaceForm, Vec3 } from '../types/graph'
import { nextColor } from '../utils/colors'
import { parseGraphEquation } from '../math/parsers'
import { buildObjectDefinition, type ObjectDefinition } from '../math/geometry/objectForms'

const makeObject = (parsed: ObjectDefinition, index: number, id: string = crypto.randomUUID(), form?: ObjectForm): GraphObject => {
  const base = { id, name: `${parsed.type === 'sphere' ? 'Esfera' : parsed.type === 'plane' ? 'Plano' : 'Recta'} ${index + 1}`, equation: parsed.equation, color: nextColor(index), opacity: parsed.type === 'line' ? 1 : parsed.type === 'plane' ? 0.2 : 0.26, visible: true, form }
  if (parsed.type === 'sphere') return { ...base, type: 'sphere', ...parsed.data }
  if (parsed.type === 'plane') return { ...base, type: 'plane', ...parsed.data, size: 18, showInternalGrid: true }
  return { ...base, type: 'line', ...parsed.data, extent: 18, showArrow: true }
}

const demo = (equation: string, type: GraphObjectType, index: number) =>
  makeObject({ ...parseGraphEquation(equation, type), equation }, index, `demo-${type}`)

const demoObjects: GraphObject[] = [
  demo('x^2 + y^2 + z^2 = 16', 'sphere', 0),
  demo('x + y - z = 1', 'plane', 1),
  demo('(x, y, z) = (-1, -2, -1) + t(2, 1, 2)', 'line', 2),
]

interface CameraRequest { position: Vec3; target: Vec3; nonce: number }

interface GraphState {
  objects: GraphObject[]
  quickTools: QuickTools
  markers: PointMarkerData[]
  selectedId: string | null
  hoveredId: string | null
  editingId: string | null
  sidebarOpen: boolean
  optionsOpen: boolean
  display: DisplaySettings
  cameraRequest: CameraRequest
  saveObjectForm: (form: ObjectForm, id?: string) => void
  saveExercise: (input: { surface: SurfaceForm } | { point: Vec3 }, id?: string) => void
  setQuickTools: (quickTools: QuickTools) => void
  removeObject: (id: string) => void
  toggleObject: (id: string) => void
  patchObject: (id: string, patch: Partial<GraphObject>) => void
  select: (id: string | null) => void
  setHovered: (id: string | null) => void
  setEditing: (id: string | null) => void
  addMarker: (objectId: string, position: Vec3) => void
  removeMarker: (id: string) => void
  clearSelection: () => void
  setSidebarOpen: (open: boolean) => void
  setOptionsOpen: (open: boolean) => void
  toggleAxis: (axis: 'x' | 'y' | 'z') => void
  togglePlane: (plane: 'xy' | 'xz' | 'yz') => void
  toggleGrid: () => void
  requestView: (view: CameraView) => void
  focusObject: (object: GraphObject) => void
}

const viewPositions: Record<CameraView, Vec3> = {
  iso: [11, 9, 12],
  front: [0, 0, 20],
  side: [20, 0, 0],
  top: [0, 20, 0.001],
}

export const useGraphStore = create<GraphState>()(persist((set, get) => ({
  objects: demoObjects,
  quickTools: ['line', 'plane', 'sphere'],
  markers: [],
  selectedId: null,
  hoveredId: null,
  editingId: null,
  sidebarOpen: true,
  optionsOpen: false,
  display: { axes: { x: true, y: true, z: true }, planes: { xy: true, xz: false, yz: false }, grid: true },
  cameraRequest: { position: viewPositions.iso, target: [0, 0, 0], nonce: 0 },
  saveObjectForm: (form, id) => {
    const definition = buildObjectDefinition(form)
    const { objects } = get()
    if (!id) {
      const object = makeObject(definition, objects.length, undefined, form)
      set({ objects: [...objects, object], selectedId: object.id })
      return
    }
    const current = objects.find((object) => object.id === id)
    if (!current || current.type !== definition.type) throw new Error('No se pudo editar el objeto.')
    const next: GraphObject = { ...current, ...definition.data, equation: definition.equation, form }
    set({ objects: objects.map((object) => object.id === id ? next : object), editingId: null, selectedId: id })
  },
  setQuickTools: (quickTools) => set({ quickTools }),
  saveExercise: (input, id) => {
    const { objects } = get()
    const existing = objects.find((object) => object.id === id)
    const label = 'point' in input ? 'Punto' : { free: 'Superficie', quadric: 'Cuádrica', cubic: 'Cúbica' }[input.surface.mode]
    const base = {
      id: existing?.id ?? crypto.randomUUID(),
      name: existing?.name ?? `${label} ${objects.length + 1}`,
      color: existing?.color ?? nextColor(objects.length),
      opacity: existing?.opacity ?? ('point' in input ? 1 : 0.42),
      visible: existing?.visible ?? true,
    }
    const object: GraphObject = 'point' in input
      ? { ...base, type: 'point', equation: `(${input.point.join(', ')})`, point: input.point }
      : { ...base, type: 'surface', equation: input.surface.equation, surface: input.surface }
    set({
      objects: existing ? objects.map((item) => item.id === object.id ? object : item) : [...objects, object],
      editingId: null,
      selectedId: object.id,
    })
  },
  removeObject: (id) => set((state) => ({
    objects: state.objects.filter((object) => object.id !== id),
    markers: state.markers.filter((marker) => marker.objectId !== id),
    selectedId: state.selectedId === id ? null : state.selectedId,
    editingId: state.editingId === id ? null : state.editingId,
  })),
  toggleObject: (id) => set((state) => ({ objects: state.objects.map((object) => object.id === id ? { ...object, visible: !object.visible } : object) })),
  patchObject: (id, patch) => set((state) => ({ objects: state.objects.map((object) => object.id === id ? { ...object, ...patch } as GraphObject : object) })),
  select: (id) => set({ selectedId: id }),
  setHovered: (id) => set({ hoveredId: id }),
  setEditing: (id) => set({ editingId: id }),
  addMarker: (objectId, position) => set((state) => ({ markers: [...state.markers, { id: crypto.randomUUID(), objectId, position }] })),
  removeMarker: (id) => set((state) => ({ markers: state.markers.filter((marker) => marker.id !== id) })),
  clearSelection: () => set({ selectedId: null, hoveredId: null }),
  setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
  setOptionsOpen: (optionsOpen) => set({ optionsOpen }),
  toggleAxis: (axis) => set((state) => ({ display: { ...state.display, axes: { ...state.display.axes, [axis]: !state.display.axes[axis] } } })),
  togglePlane: (plane) => set((state) => ({ display: { ...state.display, planes: { ...state.display.planes, [plane]: !state.display.planes[plane] } } })),
  toggleGrid: () => set((state) => ({ display: { ...state.display, grid: !state.display.grid } })),
  requestView: (view) => set((state) => ({ cameraRequest: { position: viewPositions[view], target: [0, 0, 0], nonce: state.cameraRequest.nonce + 1 } })),
  focusObject: (object) => {
    const target: Vec3 = object.type === 'sphere' ? object.center : object.type === 'surface' ? [0, 0, 0] : object.point
    const distance = object.type === 'sphere' ? Math.max(8, object.radius * 3) : 12
    set((state) => ({ cameraRequest: { position: [target[0] + distance * 0.7, target[1] + distance * 0.55, target[2] + distance], target, nonce: state.cameraRequest.nonce + 1 } }))
  },
}), {
  name: 'vectoria-scene-v1',
  partialize: (state) => ({ objects: state.objects, markers: state.markers, display: state.display, sidebarOpen: state.sidebarOpen, quickTools: state.quickTools }),
}))
