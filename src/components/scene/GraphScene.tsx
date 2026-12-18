import { Canvas } from '@react-three/fiber'
import { Suspense } from 'react'
import { useMemo } from 'react'
import { useGraphStore } from '../../store/useGraphStore'
import { CoordinateSystem } from './CoordinateSystem'
import { CameraControls } from './CameraControls'
import { SphereObject } from '../objects/SphereObject'
import { PlaneObject } from '../objects/PlaneObject'
import { LineObject } from '../objects/LineObject'
import { ExercisePoint, SurfaceObject } from '../objects/ExerciseObject'
import { PointMarker } from './PointMarker'

export const GraphScene = () => {
  const objects = useGraphStore((state) => state.objects)
  const markers = useGraphStore((state) => state.markers)
  const clearSelection = useGraphStore((state) => state.clearSelection)
  const visibleObjectIds = useMemo(() => new Set(objects.filter((object) => object.visible).map((object) => object.id)), [objects])
  return (
    <div className="scene-shell" onContextMenu={(event) => { event.preventDefault(); clearSelection() }}>
      <Canvas gl={{ antialias: true, alpha: false }} dpr={[1, 1.75]} onPointerMissed={clearSelection}>
        <color attach="background" args={['#030406']} />
        <fog attach="fog" args={['#030406', 28, 72]} />
        <ambientLight intensity={0.55} />
        <directionalLight position={[8, 12, 10]} intensity={1.1} color="#dffcff" />
        <pointLight position={[-10, -5, -8]} intensity={0.6} color="#8067c7" />
        <Suspense fallback={null}>
          <CoordinateSystem />
          {objects.map((object) => {
            if (!object.visible) return null
            if (object.type === 'sphere') return <SphereObject key={object.id} object={object} />
            if (object.type === 'plane') return <PlaneObject key={object.id} object={object} />
            if (object.type === 'surface') return <SurfaceObject key={object.id} object={object} />
            if (object.type === 'point') return <ExercisePoint key={object.id} object={object} />
            return <LineObject key={object.id} object={object} />
          })}
          {markers.filter((marker) => visibleObjectIds.has(marker.objectId)).map((marker) => <PointMarker key={marker.id} marker={marker} />)}
        </Suspense>
        <CameraControls />
      </Canvas>
      <div className="scene-hint"><span /> arrastra para orbitar · rueda para acercar</div>
    </div>
  )
}
