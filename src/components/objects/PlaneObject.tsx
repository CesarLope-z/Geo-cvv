import { Line } from '@react-three/drei'
import { useMemo } from 'react'
import * as THREE from 'three'
import type { PlaneGraphObject } from '../../types/graph'
import { normalizeVec } from '../../utils/format'
import { useObjectInteraction } from './objectInteraction'

const PlaneGrid = ({ size, color }: { size: number; color: string }) => {
  const lines = useMemo(() => {
    const result: [number, number, number][][] = []
    for (let value = -size / 2; value <= size / 2 + 0.01; value += 2) {
      result.push([[-size / 2, value, 0.006], [size / 2, value, 0.006]])
      result.push([[value, -size / 2, 0.006], [value, size / 2, 0.006]])
    }
    return result
  }, [size])
  return <>{lines.map((points, index) => <Line key={index} points={points} color={color} transparent opacity={0.1} lineWidth={0.35} />)}</>
}

export const PlaneObject = ({ object }: { object: PlaneGraphObject }) => {
  const { selected, hovered, handlers } = useObjectInteraction(object)
  const normal = useMemo(() => new THREE.Vector3(...normalizeVec(object.normal)), [object.normal])
  const quaternion = useMemo(() => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), normal), [normal])
  const half = object.size / 2
  const border = [[-half, -half, 0.01], [half, -half, 0.01], [half, half, 0.01], [-half, half, 0.01], [-half, -half, 0.01]] as [number, number, number][]
  return (
    <group position={object.point} quaternion={quaternion}>
      <mesh {...handlers}>
        <planeGeometry args={[object.size, object.size]} />
        <meshStandardMaterial color={object.color} emissive={object.color} emissiveIntensity={selected ? 0.32 : hovered ? 0.18 : 0.05} transparent opacity={Math.min(0.64, object.opacity + (selected ? 0.14 : hovered ? 0.07 : 0))} side={THREE.DoubleSide} depthWrite={false} roughness={0.42} />
      </mesh>
      {object.showInternalGrid && <PlaneGrid size={object.size} color={object.color} />}
      <Line points={border} color={object.color} lineWidth={selected ? 1.8 : 0.8} transparent opacity={selected ? 0.9 : 0.45} />
      {selected && <arrowHelper args={[new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 0, 0), 3.2, object.color, 0.65, 0.3]} />}
    </group>
  )
}
