import { useEffect, useMemo } from 'react'
import { BufferAttribute, BufferGeometry, DoubleSide } from 'three'
import { meshImplicitSurface } from '../../math/geometry/implicitSurface'
import { compileSurface } from '../../math/parsers/surface'
import type { PointGraphObject, SurfaceGraphObject } from '../../types/graph'
import { useObjectInteraction } from './objectInteraction'

export const SurfaceObject = ({ object }: { object: SurfaceGraphObject }) => {
  const { selected, hovered, handlers } = useObjectInteraction(object)
  const geometry = useMemo(() => {
    const vertices = meshImplicitSurface(compileSurface(object.surface), object.surface.range)
    const result = new BufferGeometry()
    result.setAttribute('position', new BufferAttribute(vertices, 3))
    result.computeVertexNormals()
    return result
  }, [object.surface])
  useEffect(() => () => geometry.dispose(), [geometry])
  return (
    <mesh geometry={geometry} {...handlers}>
      <meshStandardMaterial color={object.color} emissive={object.color} emissiveIntensity={selected ? 0.4 : 0.1}
        opacity={Math.min(1, object.opacity + (selected ? 0.18 : hovered ? 0.09 : 0))}
        transparent side={DoubleSide} depthWrite={false} roughness={0.68} />
    </mesh>
  )
}

export const ExercisePoint = ({ object }: { object: PointGraphObject }) => {
  const { selected, hovered, handlers } = useObjectInteraction(object)
  return (
    <mesh position={object.point} scale={selected ? 1.55 : hovered ? 1.25 : 1} {...handlers}>
      <sphereGeometry args={[0.14, 16, 12]} />
      <meshBasicMaterial color={object.color} transparent opacity={object.opacity} />
    </mesh>
  )
}
