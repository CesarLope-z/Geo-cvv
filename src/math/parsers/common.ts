import { parse, type MathNode } from 'mathjs'

const allowedOperators = new Set(['+', '-', '*', '/', '^'])
const allowedSymbols = new Set(['x', 'y', 'z'])

export const prepareExpression = (source: string) =>
  source
    .replace(/[−–—]/g, '-')
    .replace(/\s+/g, '')
    .replace(/(\d|\))(?=[xyz(])/gi, '$1*')
    .replace(/([xyz])(?=\d|[xyz(])/gi, '$1*')
    .replace(/\)(?=\d)/g, ')*')

export const parseEquationNode = (equation: string): MathNode => {
  const parts = equation.split('=')
  if (parts.length !== 2 || !parts[0] || !parts[1]) throw new Error('Revisa la ecuación')
  const node = parse(`(${prepareExpression(parts[0])})-(${prepareExpression(parts[1])})`)

  node.traverse((child) => {
    const typed = child as MathNode & { name?: string; op?: string }
    if (child.type === 'SymbolNode' && typed.name && !allowedSymbols.has(typed.name)) throw new Error('Solo usa x, y, z')
    if (child.type === 'FunctionNode') throw new Error('Función no admitida')
    if (child.type === 'OperatorNode' && typed.op && !allowedOperators.has(typed.op)) throw new Error('Operación no admitida')
  })
  return node
}

export type ScalarField = (x: number, y: number, z: number) => number

export const compileEquation = (equation: string): ScalarField => {
  const compiled = parseEquationNode(equation).compile()
  return (x, y, z) => {
    const value = compiled.evaluate({ x, y, z })
    if (typeof value !== 'number' || !Number.isFinite(value)) throw new Error('Revisa la ecuación')
    return value
  }
}

export const nearlyEqual = (a: number, b: number, tolerance = 1e-6) =>
  Math.abs(a - b) <= tolerance * Math.max(1, Math.abs(a), Math.abs(b))
