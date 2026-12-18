import type { PlaneGraphObject, Vec3 } from '../../types/graph'
import { planeAxisIntersections } from '../geometry/intersections'
import { cleanNumber, formatNumber } from '../../utils/format'
import { compileEquation, nearlyEqual } from './common'

export type PlaneData = Pick<PlaneGraphObject, 'normal' | 'point' | 'intercepts' | 'normalizedEquation'>

export const parsePlane = (equation: string): PlaneData => {
  const f = compileEquation(equation)
  const c = f(0, 0, 0)
  const normal = [f(1, 0, 0) - c, f(0, 1, 0) - c, f(0, 0, 1) - c] as Vec3
  if (Math.hypot(...normal) < 1e-9) throw new Error('El plano necesita una normal')
  const samples: Vec3[] = [[2, -1, 3], [-1.5, 2.5, 0.5], [0.25, -0.75, 1.25]]
  for (const [x, y, z] of samples) {
    if (!nearlyEqual(f(x, y, z), normal[0] * x + normal[1] * y + normal[2] * z + c)) {
      throw new Error('No parece un plano')
    }
  }
  const constant = -c
  const dominant = normal.reduce((best, value, index) => Math.abs(value) > Math.abs(normal[best]) ? index : best, 0)
  const point: Vec3 = [0, 0, 0]
  point[dominant] = cleanNumber(constant / normal[dominant])
  const length = Math.hypot(...normal)
  const unit = normal.map((value) => cleanNumber(value / length)) as Vec3
  const normalizedConstant = cleanNumber(constant / length)
  const variable = ['x', 'y', 'z']
  const left = unit.map((value, index) => `${value >= 0 && index ? '+' : ''}${formatNumber(value)}${variable[index]}`).join(' ')
  return {
    normal: normal.map(cleanNumber) as Vec3,
    point,
    intercepts: planeAxisIntersections(normal, constant),
    normalizedEquation: `${left} = ${formatNumber(normalizedConstant)}`,
  }
}
