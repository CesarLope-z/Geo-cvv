import type { AxisIntersection, Vec3 } from '../../types/graph'
import { cleanNumber } from '../../utils/format'

export const sphereAxisIntersections = (center: Vec3, radius: number): AxisIntersection[] => {
  const result: AxisIntersection[] = []
  ;(['x', 'y', 'z'] as const).forEach((axis, axisIndex) => {
    const other = [0, 1, 2].filter((i) => i !== axisIndex)
    const remaining = radius ** 2 - center[other[0]] ** 2 - center[other[1]] ** 2
    if (remaining < -1e-8) return
    const delta = Math.sqrt(Math.max(0, remaining))
    const points = [center[axisIndex] - delta, center[axisIndex] + delta]
      .filter((value, index, all) => index === 0 || Math.abs(value - all[0]) > 1e-8)
      .map((value) => {
        const point: Vec3 = [0, 0, 0]
        point[axisIndex] = cleanNumber(value)
        return point
      })
    result.push({ axis, points })
  })
  return result
}

export const planeAxisIntersections = (normal: Vec3, constant: number): AxisIntersection[] =>
  (['x', 'y', 'z'] as const).flatMap((axis, index) => {
    if (Math.abs(normal[index]) < 1e-9) return []
    const point: Vec3 = [0, 0, 0]
    point[index] = cleanNumber(constant / normal[index])
    return [{ axis, points: [point] }]
  })
