import type { ThreeEvent } from '@react-three/fiber'
import { useCursor } from '@react-three/drei'
import type { GraphObject } from '../../types/graph'
import { useGraphStore } from '../../store/useGraphStore'

export const useObjectInteraction = (object: GraphObject) => {
  const selectedId = useGraphStore((state) => state.selectedId)
  const hoveredId = useGraphStore((state) => state.hoveredId)
  const select = useGraphStore((state) => state.select)
  const setHovered = useGraphStore((state) => state.setHovered)
  const addMarker = useGraphStore((state) => state.addMarker)
  const focusObject = useGraphStore((state) => state.focusObject)
  const selected = selectedId === object.id
  const hovered = hoveredId === object.id
  useCursor(hovered, 'crosshair', 'default')

  return {
    selected,
    hovered,
    handlers: {
      onPointerOver: (event: ThreeEvent<PointerEvent>) => { event.stopPropagation(); setHovered(object.id) },
      onPointerOut: (event: ThreeEvent<PointerEvent>) => { event.stopPropagation(); setHovered(null) },
      onClick: (event: ThreeEvent<MouseEvent>) => {
        event.stopPropagation()
        if (selected && object.type !== 'point') addMarker(object.id, [event.point.x, event.point.y, event.point.z])
        else select(object.id)
      },
      onDoubleClick: (event: ThreeEvent<MouseEvent>) => { event.stopPropagation(); focusObject(object) },
      onContextMenu: (event: ThreeEvent<MouseEvent>) => { event.stopPropagation(); select(null) },
    },
  }
}
