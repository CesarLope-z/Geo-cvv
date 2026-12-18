import { Line, Text } from '@react-three/drei'
import { useGraphStore } from '../../store/useGraphStore'

const Axis = ({ axis, color, end, label }: { axis: 'x' | 'y' | 'z'; color: string; end: [number, number, number]; label: string }) => {
  const visible = useGraphStore((state) => state.display.axes[axis])
  if (!visible) return null
  const start = end.map((value) => -value) as [number, number, number]
  const labelPosition = end.map((value) => value * 1.04) as [number, number, number]
  return (
    <group>
      <Line points={[start, end]} color={color} lineWidth={1.15} transparent opacity={0.72} />
      <Text position={labelPosition} color={color} fontSize={0.22} anchorX="center" anchorY="middle">{label}</Text>
      {[-10, -5, 5, 10].map((value) => {
        const position: [number, number, number] = axis === 'x' ? [value, 0, 0] : axis === 'y' ? [0, value, 0] : [0, 0, value]
        return <Text key={value} position={position} color="#70808b" fontSize={0.12} anchorX="center" anchorY="middle">{value}</Text>
      })}
    </group>
  )
}

const CoordinateGrid = ({ plane }: { plane: 'xy' | 'xz' | 'yz' }) => {
  const enabled = useGraphStore((state) => state.display.planes[plane])
  const grid = useGraphStore((state) => state.display.grid)
  if (!enabled) return null
  const rotation: [number, number, number] = plane === 'xy' ? [Math.PI / 2, 0, 0] : plane === 'yz' ? [0, 0, Math.PI / 2] : [0, 0, 0]
  return (
    <group rotation={rotation}>
      {grid && <gridHelper args={[24, 24, '#273139', '#171d22']} position={[0, 0, 0]} />}
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[24, 24]} />
        <meshBasicMaterial color="#71808a" transparent opacity={0.012} depthWrite={false} />
      </mesh>
    </group>
  )
}

export const CoordinateSystem = () => (
  <group>
    <CoordinateGrid plane="xy" />
    <CoordinateGrid plane="xz" />
    <CoordinateGrid plane="yz" />
    <Axis axis="x" color="#d96f62" end={[12.5, 0, 0]} label="X" />
    <Axis axis="y" color="#58bb7b" end={[0, 12.5, 0]} label="Y" />
    <Axis axis="z" color="#4bbdc5" end={[0, 0, 12.5]} label="Z" />
  </group>
)
