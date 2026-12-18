import { OrbitControls, PerspectiveCamera } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { useGraphStore } from '../../store/useGraphStore'

export const CameraControls = () => {
  const controls = useRef<any>(null)
  const request = useGraphStore((state) => state.cameraRequest)
  const transition = useRef<{ position: THREE.Vector3; target: THREE.Vector3 } | null>(null)

  useEffect(() => {
    transition.current = { position: new THREE.Vector3(...request.position), target: new THREE.Vector3(...request.target) }
  }, [request.nonce, request.position, request.target])

  useFrame(({ camera }, delta) => {
    if (!transition.current || !controls.current) return
    const factor = 1 - Math.exp(-delta * 5.5)
    camera.position.lerp(transition.current.position, factor)
    controls.current.target.lerp(transition.current.target, factor)
    controls.current.update()
    if (camera.position.distanceTo(transition.current.position) < 0.02 && controls.current.target.distanceTo(transition.current.target) < 0.02) transition.current = null
  })

  return (
    <>
      <PerspectiveCamera makeDefault position={[11, 9, 12]} fov={46} near={0.1} far={400} />
      <OrbitControls ref={controls} makeDefault enableDamping dampingFactor={0.07} rotateSpeed={0.62} zoomSpeed={0.8} panSpeed={0.7} minDistance={2.2} maxDistance={75} />
    </>
  )
}
