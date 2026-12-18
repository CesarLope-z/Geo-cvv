import type { BasicGraphObject, FormMode, ObjectForm, Vec3 } from '../../types/graph'
import type { LineData } from '../parsers/line'
import type { PlaneData } from '../parsers/plane'
import type { SphereData } from '../parsers/sphere'
import { planeAxisIntersections, sphereAxisIntersections } from './intersections'

export type ObjectDefinition =
  | { type: 'line'; equation: string; data: LineData }
  | { type: 'plane'; equation: string; data: PlaneData }
  | { type: 'sphere'; equation: string; data: SphereData }

const axes = ['x', 'y', 'z'] as const
const vector = (values: number[], start = 0): Vec3 => [values[start], values[start + 1], values[start + 2]]
const tuple = (values: Vec3) => `(${values.join(', ')})`
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cross = ([a, b, c]: Vec3, [d, e, f]: Vec3): Vec3 => [b * f - c * e, c * d - a * f, a * e - b * d]
const subtract = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const scale = (v: Vec3, k: number): Vec3 => [v[0] * k, v[1] * k, v[2] * k]
const magnitude = (v: Vec3) => Math.hypot(...v)

const polynomial = (terms: [number, string][]) => {
  const nonzero = terms.filter(([n]) => n !== 0)
  return nonzero.map(([n, symbol], i) => {
    const sign = n < 0 ? (i ? ' − ' : '−') : (i ? ' + ' : '')
    const coefficient = symbol && Math.abs(n) === 1 ? '' : Math.abs(n)
    return `${sign}${coefficient}${symbol}`
  }).join('') || '0'
}

const planeEquation = (normal: Vec3, constant: number) =>
  `${polynomial([...axes.map((axis, i): [number, string] => [normal[i], axis]), [constant, '']])} = 0`

const shifted = (axis: string, origin: number) =>
  origin === 0 ? axis : `(${axis} ${origin > 0 ? '−' : '+'} ${Math.abs(origin)})`

const lineDefinition = (point: Vec3, direction: Vec3, equation?: string): ObjectDefinition => {
  const length = magnitude(direction)
  if (!length) throw new Error('El vector director debe ser distinto de cero.')
  const parametricEquation = axes.map((axis, i) =>
    `${axis} = ${polynomial([[point[i], ''], [direction[i], 't']])}`,
  ).join('\n')
  return {
    type: 'line',
    equation: equation ?? parametricEquation,
    data: { point, direction, parametricEquation },
  }
}

const planeDefinition = (normal: Vec3, constant: number, equation: string, point?: Vec3): ObjectDefinition => {
  const length = magnitude(normal)
  if (!length) throw new Error('El vector normal debe ser distinto de cero.')
  const unit = normal.map((value) => value / length) as Vec3
  const offset = constant / length
  if (!Number.isFinite(offset)) throw new Error('Los coeficientes del plano están fuera de escala.')
  const normalizedEquation = planeEquation(unit.map((value) => Number(value.toPrecision(5))) as Vec3, Number(offset.toPrecision(5)))
  return {
    type: 'plane',
    equation,
    data: {
      normal,
      point: point ?? scale(unit, -offset),
      intercepts: planeAxisIntersections(unit, -offset),
      normalizedEquation,
    },
  }
}

const independentNormal = (u: Vec3, v: Vec3, message: string) => {
  const uLength = magnitude(u)
  const vLength = magnitude(v)
  if (!uLength || !vLength) throw new Error(message)
  const normal = cross(u.map((n) => n / uLength) as Vec3, v.map((n) => n / vLength) as Vec3)
  if (magnitude(normal) < 1e-12) throw new Error(message)
  return normal
}

const intersectPlanes = (values: number[]): ObjectDefinition => {
  const first = vector(values)
  const second = vector(values, 4)
  const direction = independentNormal(first, second, 'Los planos necesitan normales no nulas y no pueden ser paralelos ni coincidentes.')
  const firstLength = magnitude(first)
  const secondLength = magnitude(second)
  const weighted = subtract(
    scale(first.map((n) => n / firstLength) as Vec3, -values[7] / secondLength),
    scale(second.map((n) => n / secondLength) as Vec3, -values[3] / firstLength),
  )
  const point = scale(cross(direction, weighted), 1 / dot(direction, direction))
  if (!point.every(Number.isFinite)) throw new Error('Los coeficientes de los planos están fuera de escala.')
  return lineDefinition(point, direction, `${planeEquation(first, values[3])}\n${planeEquation(second, values[7])}`)
}

const sphereDefinition = (form: FormMode, values: number[]): ObjectDefinition => {
  const general = form === 'sphere-general'
  const center = general ? scale(vector(values), -0.5) : vector(values)
  const radius = general ? Math.sqrt(dot(center, center) - values[3]) : values[3]
  if (!(radius > 0) || !Number.isFinite(radius)) throw new Error('La esfera debe tener un radio real y mayor que cero.')
  const equation = general
    ? `${polynomial([...axes.map((axis): [number, string] => [1, `${axis}²`]), ...axes.map((axis, i): [number, string] => [values[i], axis]), [values[3], '']])} = 0`
    : `${axes.map((axis, i) => `${shifted(axis, center[i])}²`).join(' + ')} = ${radius ** 2 || `(${radius})²`}`
  return { type: 'sphere', equation, data: { center, radius, intersections: sphereAxisIntersections(center, radius) } }
}

export const buildObjectDefinition = ({ mode, values }: ObjectForm): ObjectDefinition => {
  const numericForm = values.map((value) => {
    const normalized = value.trim().replace(',', '.').replace('−', '-')
    if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(normalized) || !Number.isFinite(Number(normalized))) {
      throw new Error('Completa todos los campos con números válidos.')
    }
    if (Math.abs(Number(normalized)) > 1e12) throw new Error('Usa valores entre −10¹² y 10¹².')
    return Number(normalized)
  })
  const first = vector(numericForm)
  switch (mode) {
    case 'line-parametric':
      return lineDefinition(first, vector(numericForm, 3))
    case 'line-continuous': {
      const direction = vector(numericForm, 3)
      const fractions = axes.flatMap((axis, i) => direction[i] ? [`${shifted(axis, first[i])}/${direction[i] < 0 ? `(${direction[i]})` : direction[i]}`] : [])
      const fixed = axes.flatMap((axis, i) => direction[i] ? [] : [`${axis} = ${first[i]}`])
      return lineDefinition(first, direction, [fractions.length > 1 ? fractions.join(' = ') : '', ...fixed].filter(Boolean).join('  ·  '))
    }
    case 'line-points': {
      const second = vector(numericForm, 3)
      const direction = subtract(second, first)
      if (!magnitude(direction)) throw new Error('Introduce dos puntos distintos.')
      return lineDefinition(first, direction, `P = ${tuple(first)}, Q = ${tuple(second)}`)
    }
    case 'line-intersection':
      return intersectPlanes(numericForm)
    case 'plane-general':
      return planeDefinition(first, numericForm[3], planeEquation(first, numericForm[3]))
    case 'plane-normal': {
      const normal = vector(numericForm, 3)
      const equation = `${tuple(normal)} · (${axes.map((axis, i) => shifted(axis, first[i])).join(', ')}) = 0`
      return planeDefinition(normal, -dot(first, normal), equation, first)
    }
    case 'plane-parametric': {
      const u = vector(numericForm, 3)
      const v = vector(numericForm, 6)
      const normal = independentNormal(u, v, 'Introduce dos vectores no nulos y no paralelos.')
      return planeDefinition(normal, -dot(first, normal), `(x, y, z) = ${tuple(first)} + s${tuple(u)} + t${tuple(v)}`, first)
    }
    case 'plane-points': {
      const second = vector(numericForm, 3)
      const third = vector(numericForm, 6)
      const normal = independentNormal(subtract(second, first), subtract(third, first), 'Introduce tres puntos que no estén en una misma recta.')
      return planeDefinition(normal, -dot(first, normal), `P = ${tuple(first)}, Q = ${tuple(second)}, R = ${tuple(third)}`, first)
    }
    case 'sphere-canonical':
    case 'sphere-general':
      return sphereDefinition(mode, numericForm)
  }
}

export const formFromObject = (object: BasicGraphObject): ObjectForm => {
  if (object.form) return object.form
  if (object.type === 'line') return { mode: 'line-parametric', values: [...object.point, ...object.direction].map(String) }
  if (object.type === 'plane') return { mode: 'plane-general', values: [...object.normal, -dot(object.normal, object.point)].map(String) }
  return { mode: 'sphere-canonical', values: [...object.center, object.radius].map(String) }
}
