import { Html } from '@react-three/drei'
import type { PointMarkerData } from '../../types/graph'
import { useGraphStore } from '../../store/useGraphStore'
import { formatNumber } from '../../utils/format'

export const PointMarker = ({ marker }: { marker: PointMarkerData }) => {
  const remove = useGraphStore((state) => state.removeMarker)
  return (
    <group position={marker.position}>
      <mesh>
        <sphereGeometry args={[0.09, 16, 12]} />
        <meshBasicMaterial color="#effcff" />
      </mesh>
      <Html position={[0.12, 0.12, 0]} center={false} zIndexRange={[40, 0]}>
        <button className="marker-label" onClick={(event) => { event.stopPropagation(); remove(marker.id) }} title="Eliminar marcador">
          {marker.position.map((value) => formatNumber(value)).join(' · ')} <span>×</span>
        </button>
      </Html>
    </group>
  )
}
