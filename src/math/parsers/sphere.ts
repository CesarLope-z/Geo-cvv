import type { SphereGraphObject, Vec3 } from '../../types/graph'
import { sphereAxisIntersections } from '../geometry/intersections'
import { compileEquation, nearlyEqual } from './common'
import { cleanNumber } from '../../utils/format'

export type SphereData = Pick<SphereGraphObject, 'center' | 'radius' | 'intersections'>

export const parseSphere = (equation: string): SphereData => {
  const f = compileEquation(equation)
  const c = f(0, 0, 0)
  const basis: Vec3[] = [[1, 0, 0], [0, 1, 0], [0, 0, 1]]
  const linear = basis.map(([x, y, z]) => (f(x, y, z) - f(-x, -y, -z)) / 2) as Vec3
  const quadratic = basis.map(([x, y, z]) => (f(x, y, z) + f(-x, -y, -z) - 2 * c) / 2) as Vec3
  const crossPairs: [Vec3, Vec3][] = [
    [[1, 1, 0], [1, -1, 0]],
    [[1, 0, 1], [1, 0, -1]],
    [[0, 1, 1], [0, 1, -1]],
  ]
  const cross = crossPairs.map(([p, m]) => {
    const [x, y, z] = p
    const [mx, my, mz] = m
    return (f(x, y, z) + f(-x, -y, -z) - f(mx, my, mz) - f(-mx, -my, -mz)) / 4
  })

  const q = quadratic.reduce((sum, value) => sum + value, 0) / 3
  if (Math.abs(q) < 1e-9 || quadratic.some((value) => !nearlyEqual(value, q)) || cross.some((value) => Math.abs(value) > 1e-6)) {
    throw new Error('No parece una esfera')
  }

  const center = linear.map((value) => cleanNumber(-value / (2 * q))) as Vec3
  const radiusSquared = center.reduce((sum, value) => sum + value ** 2, 0) - c / q
  if (radiusSquared <= 0 || !Number.isFinite(radiusSquared)) throw new Error('El radio debe ser positivo')

  // Check the sampled polynomial against the inferred sphere to reject higher-order input.
  const samples: Vec3[] = [[2, 1, -1], [-1, 2, 2], [0.5, -1.5, 2.5]]
  for (const [x, y, z] of samples) {
    const expected = q * ((x - center[0]) ** 2 + (y - center[1]) ** 2 + (z - center[2]) ** 2 - radiusSquared)
    if (!nearlyEqual(f(x, y, z), expected, 1e-5)) throw new Error('No parece una esfera')
  }

  const radius = cleanNumber(Math.sqrt(radiusSquared))
  return { center, radius, intersections: sphereAxisIntersections(center, radius) }
}
