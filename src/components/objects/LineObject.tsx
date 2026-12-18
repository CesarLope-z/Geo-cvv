import { Line } from '@react-three/drei'
import { useMemo } from 'react'
import * as THREE from 'three'
import type { LineGraphObject } from '../../types/graph'
import { normalizeVec } from '../../utils/format'
import { useObjectInteraction } from './objectInteraction'

export const LineObject = ({ object }: { object: LineGraphObject }) => {
  const { selected, hovered, handlers } = useObjectInteraction(object)
  const direction = useMemo(() => normalizeVec(object.direction), [object.direction])
  const start = object.point.map((value, index) => value - direction[index] * object.extent) as [number, number, number]
  const end = object.point.map((value, index) => value + direction[index] * object.extent) as [number, number, number]
  return (
    <group>
      <Line points={[start, end]} color={object.color} lineWidth={selected ? 3.2 : hovered ? 2.7 : 2} transparent opacity={selected ? 1 : hovered ? 0.9 : 0.72} {...handlers} />
      <mesh position={object.point} {...handlers}>
        <sphereGeometry args={[selected ? 0.13 : 0.09, 16, 12]} />
        <meshBasicMaterial color={object.color} />
      </mesh>
      {object.showArrow && <arrowHelper args={[new THREE.Vector3(...direction), new THREE.Vector3(...object.point), 3.8, object.color, 0.55, 0.24]} />}
    </group>
  )
}
