import type { GraphObjectType } from '../../types/graph'
import { parseSphere } from './sphere'
import { parsePlane } from './plane'
import { parseLine } from './line'

export const inferType = (equation: string): GraphObjectType => {
  const source = equation.toLowerCase()
  if (/\bt\b/.test(source) || /^\s*\(\s*x\s*,/.test(source)) return 'line'
  if (/\^\s*2|²/.test(source)) return 'sphere'
  return 'plane'
}

export const parseGraphEquation = (equation: string, requested: GraphObjectType | 'auto') => {
  const type = requested === 'auto' ? inferType(equation) : requested
  if (type === 'sphere') return { type, data: parseSphere(equation) } as const
  if (type === 'plane') return { type, data: parsePlane(equation) } as const
  return { type, data: parseLine(equation) } as const
}
