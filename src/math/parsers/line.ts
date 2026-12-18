import type { LineGraphObject, Vec3 } from '../../types/graph'
import { cleanNumber, formatVec } from '../../utils/format'

export type LineData = Pick<LineGraphObject, 'point' | 'direction' | 'parametricEquation'>

const parseTuple = (source: string): Vec3 => {
  const values = source.split(',').map((item) => Number(item.trim()))
  if (values.length !== 3 || values.some((value) => !Number.isFinite(value))) throw new Error('Revisa los tres componentes')
  return values.map(cleanNumber) as Vec3
}

const parseLinearT = (expression: string): { constant: number; coefficient: number } => {
  const clean = expression.replace(/\s+/g, '').replace(/[−–—]/g, '-')
  const terms = clean.replace(/-/g, '+-').split('+').filter(Boolean)
  let constant = 0
  let coefficient = 0
  for (const term of terms) {
    if (term.includes('t')) {
      if (!/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)?\*?t$/i.test(term)) throw new Error('Revisa la recta')
      const raw = term.replace('*', '').replace(/t/i, '')
      coefficient += raw === '' || raw === '+' ? 1 : raw === '-' ? -1 : Number(raw)
    } else {
      const value = Number(term)
      if (!Number.isFinite(value)) throw new Error('Revisa la recta')
      constant += value
    }
  }
  if (![constant, coefficient].every(Number.isFinite)) throw new Error('Revisa la recta')
  return { constant, coefficient }
}

export const parseLine = (equation: string): LineData => {
  const compact = equation.replace(/[−–—]/g, '-').trim()
  const tupleMatch = compact.match(/^\s*\(\s*x\s*,\s*y\s*,\s*z\s*\)\s*=\s*\(([^)]+)\)\s*\+\s*t\s*\(([^)]+)\)\s*$/i)
  let point: Vec3
  let direction: Vec3
  if (tupleMatch) {
    point = parseTuple(tupleMatch[1])
    direction = parseTuple(tupleMatch[2])
  } else {
    const lines = compact.split(/[;\n]+/).map((line) => line.trim()).filter(Boolean)
    if (lines.length !== 3) throw new Error('Usa una ecuación por coordenada')
    const components = new Map<string, { constant: number; coefficient: number }>()
    for (const line of lines) {
      const match = line.match(/^([xyz])\s*=\s*(.+)$/i)
      if (!match) throw new Error('Revisa la recta')
      components.set(match[1].toLowerCase(), parseLinearT(match[2]))
    }
    if (!['x', 'y', 'z'].every((axis) => components.has(axis))) throw new Error('Falta una coordenada')
    point = ['x', 'y', 'z'].map((axis) => cleanNumber(components.get(axis)!.constant)) as Vec3
    direction = ['x', 'y', 'z'].map((axis) => cleanNumber(components.get(axis)!.coefficient)) as Vec3
  }
  if (Math.hypot(...direction) < 1e-9) throw new Error('El vector director no puede ser cero')
  return { point, direction, parametricEquation: `(x, y, z) = ${formatVec(point)} + t${formatVec(direction)}` }
}
