import type { Vec3 } from '../../types/graph'
import type { ScalarField } from '../parsers/common'

const offsets: Vec3[] = [[0,0,0], [1,0,0], [0,1,0], [1,1,0], [0,0,1], [1,0,1], [0,1,1], [1,1,1]]
const tetrahedra = [[0,1,3,7], [0,3,2,7], [0,2,6,7], [0,6,4,7], [0,4,5,7], [0,5,1,7]]

export const meshImplicitSurface = (field: ScalarField, range: number, steps = 36): Float32Array => {
  const width = steps + 1
  const step = 2 * range / steps
  const coordinate = (i: number) => -range + i * step
  const index = (i: number, j: number, k: number) => i + width * (j + width * k)
  const samples = new Float64Array(width ** 3)
  const triangles: number[] = []
  const addTriangle = (a: Vec3 | null, b: Vec3 | null, c: Vec3 | null, positive: Vec3) => {
    if (!a || !b || !c) return
    const u = b.map((n, i) => n - a[i])
    const v = c.map((n, i) => n - a[i])
    const normal = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]
    if (!normal.some(Boolean)) return
    const facesPositive = normal.reduce((sum, n, i) => sum + n * (positive[i] - a[i]), 0) >= 0
    triangles.push(...a, ...(facesPositive ? b : c), ...(facesPositive ? c : b))
  }

  for (let k = 0; k < width; k++) for (let j = 0; j < width; j++) for (let i = 0; i < width; i++) {
    samples[index(i, j, k)] = field(coordinate(i), coordinate(j), coordinate(k))
  }

  for (let k = 0; k < steps; k++) for (let j = 0; j < steps; j++) for (let i = 0; i < steps; i++) {
    const values = offsets.map(([x, y, z]) => samples[index(i + x, j + y, k + z)])
    if (!values.some((v) => v < 0) || !values.some((v) => v >= 0)) continue
    const corners = offsets.map(([x, y, z]): Vec3 => [coordinate(i + x), coordinate(j + y), coordinate(k + z)])
    const edge = (a: number, b: number): Vec3 | null => {
      const first = corners[a], second = corners[b]
      const initialA = values[a], initialB = values[b]
      if (initialB === 0) return second
      let low = 0, high = 1
      let result: Vec3 = first
      for (let pass = 0; pass < 9; pass++) {
        const t = pass === 0 ? initialA / (initialA - initialB) : (low + high) / 2
        result = first.map((value, axis) => value + t * (second[axis] - value)) as Vec3
        const value = field(...result)
        if (!Number.isFinite(value)) return null
        if (Math.abs(value) <= Math.max(Math.abs(initialA), Math.abs(initialB)) * 0.008) return result
        if (value < 0) low = t
        else high = t
      }
      return null
    }
    for (const tetra of tetrahedra) {
      if (tetra.some((n) => !Number.isFinite(values[n]))) continue
      const negative = tetra.filter((n) => values[n] < 0)
      const positive = tetra.filter((n) => values[n] >= 0)
      if (negative.length === 1) {
        const [a, b, c] = positive.map((n) => edge(negative[0], n))
        addTriangle(a, b, c, corners[positive[0]])
      } else if (positive.length === 1) {
        const [a, b, c] = negative.map((n) => edge(n, positive[0]))
        addTriangle(a, b, c, corners[positive[0]])
      } else if (negative.length === 2) {
        const [a, b] = positive.map((n) => edge(negative[0], n))
        const [c, d] = positive.map((n) => edge(negative[1], n))
        addTriangle(a, b, c, corners[positive[0]])
        addTriangle(c, b, d, corners[positive[1]])
      }
    }
  }
  return new Float32Array(triangles)
}
