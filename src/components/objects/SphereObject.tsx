import { Line } from '@react-three/drei'
import { useMemo } from 'react'
import * as THREE from 'three'
import type { SphereGraphObject } from '../../types/graph'
import { useObjectInteraction } from './objectInteraction'

export const SphereObject = ({ object }: { object: SphereGraphObject }) => {
  const { selected, hovered, handlers } = useObjectInteraction(object)
  const ring = useMemo(() => Array.from({ length: 65 }, (_, i) => {
    const angle = (i / 64) * Math.PI * 2
    return [object.center[0] + Math.cos(angle) * object.radius, object.center[1] + Math.sin(angle) * object.radius, object.center[2]] as [number, number, number]
  }), [object.center, object.radius])
  const emissive = useMemo(() => new THREE.Color(object.color).multiplyScalar(selected ? 0.45 : hovered ? 0.25 : 0.08), [object.color, selected, hovered])
  return (
    <group>
      <mesh position={object.center} {...handlers}>
        <sphereGeometry args={[object.radius, 48, 32]} />
        <meshStandardMaterial color={object.color} emissive={emissive} transparent opacity={Math.min(0.72, object.opacity + (selected ? 0.16 : hovered ? 0.08 : 0))} roughness={0.28} metalness={0.08} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      <Line points={ring} color={object.color} lineWidth={selected ? 1.8 : 0.7} transparent opacity={selected ? 0.9 : 0.34} />
      <mesh position={object.center}>
        <sphereGeometry args={[object.radius * 1.004, 24, 16]} />
        <meshBasicMaterial color={object.color} wireframe transparent opacity={selected ? 0.16 : 0.055} depthWrite={false} />
      </mesh>
    </group>
  )
}
