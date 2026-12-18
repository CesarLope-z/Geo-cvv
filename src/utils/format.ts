import type { Vec3 } from '../types/graph'

export const cleanNumber = (value: number, precision = 3) => {
  const rounded = Math.abs(value) < 1e-10 ? 0 : Number(value.toFixed(precision))
  return Object.is(rounded, -0) ? 0 : rounded
}

export const formatNumber = (value: number) => cleanNumber(value).toString()

export const formatVec = (value: Vec3) => `(${value.map(formatNumber).join(', ')})`

export const vecLength = ([x, y, z]: Vec3) => Math.hypot(x, y, z)

export const normalizeVec = (value: Vec3): Vec3 => {
  const length = vecLength(value)
  if (!length) throw new Error('Vector vacío')
  return value.map((v) => v / length) as Vec3
}
