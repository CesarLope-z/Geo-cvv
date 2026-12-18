import { parse, type MathNode } from 'mathjs'
import type { SurfaceForm } from '../../types/graph'
import type { ScalarField } from './common'

const functions: Record<string, (value: number) => number> = {
  abs: Math.abs, sqrt: Math.sqrt, sin: Math.sin, cos: Math.cos, tan: Math.tan,
  exp: Math.exp, log: Math.log,
}

type Term = { field: ScalarField; degree: number; constant?: number }

const constant = (value: number): Term => ({ field: () => value, degree: 0, constant: value })

const getTerm = (node: MathNode, cylindrical: boolean, polynomial: boolean): Term => {
  switch (node.type) {
    case 'ConstantNode': {
      const { value } = node as MathNode & { value: unknown }
      if (typeof value === 'number' && Number.isFinite(value)) return constant(value)
      break
    }
    case 'ParenthesisNode':
      return getTerm((node as MathNode & { content: MathNode }).content, cylindrical, polynomial)
    case 'SymbolNode': {
      const { name } = node as MathNode & { name: string }
      if (name === 'pi') return constant(Math.PI)
      if (name === 'x' && !cylindrical) return { field: (x) => x, degree: 1 }
      if (name === 'y' && !cylindrical) return { field: (_, y) => y, degree: 1 }
      if (name === 'z') return { field: (_, __, z) => z, degree: 1 }
      if (name === 'r' && cylindrical) return { field: (x, y) => Math.hypot(x, y), degree: 1 }
      if (name === 'theta' && cylindrical) {
        return { field: (x, y) => (Math.atan2(y, x) + 2 * Math.PI) % (2 * Math.PI), degree: 1 }
      }
      throw new Error(cylindrical ? 'Usa r, θ y z en coordenadas cilíndricas.' : 'Usa x, y y z en coordenadas cartesianas.')
    }
    case 'FunctionNode': {
      const { fn, args } = node as MathNode & { fn: MathNode; args: MathNode[] }
      const name = (fn as MathNode & { name?: string }).name ?? ''
      if (polynomial || fn.type !== 'SymbolNode' || !Object.hasOwn(functions, name) || args.length !== 1) {
        throw new Error('Función no admitida para esta forma.')
      }
      const arg = getTerm(args[0], cylindrical, polynomial)
      return { degree: 1, field: (x, y, z) => functions[name](arg.field(x, y, z)) }
    }
    case 'OperatorNode': {
      const { op, args } = node as MathNode & { op: string; args: MathNode[] }
      if (args.length === 1 && (op === '+' || op === '-')) {
        const term = getTerm(args[0], cylindrical, polynomial)
        if (op === '+') return term
        if (term.constant !== undefined) return constant(-term.constant)
        return { degree: term.degree, field: (x, y, z) => -term.field(x, y, z) }
      }
      if (args.length !== 2) break
      const left = getTerm(args[0], cylindrical, polynomial)
      const right = getTerm(args[1], cylindrical, polynomial)
      let degree = Math.max(left.degree, right.degree)
      let operation: (a: number, b: number) => number
      switch (op) {
        case '+': operation = (a, b) => a + b; break
        case '-': operation = (a, b) => a - b; break
        case '*': operation = (a, b) => a * b; degree = left.degree + right.degree; break
        case '/':
          if (right.constant === 0 || (polynomial && right.constant === undefined)) throw new Error('Usa un denominador constante distinto de cero.')
          operation = (a, b) => a / b
          break
        case '^':
          if (polynomial && (right.constant === undefined || !Number.isInteger(right.constant) || right.constant < 0 || right.constant > 3)) {
            throw new Error('Usa potencias enteras de 0 a 3.')
          }
          degree = left.degree * (right.constant ?? 1)
          operation = (a, b) => a ** b
          break
        default: throw new Error('Operación no admitida.')
      }
      if (left.constant !== undefined && right.constant !== undefined) {
        const value = operation(left.constant, right.constant)
        if (!Number.isFinite(value)) throw new Error('Revisa las constantes de la ecuación.')
        return constant(value)
      }
      return { degree, field: (x, y, z) => operation(left.field(x, y, z), right.field(x, y, z)) }
    }
  }
  throw new Error('Escribe una ecuación matemática con una sola igualdad.')
}

export const compileSurface = (form: SurfaceForm): ScalarField => {
  if (!(form.range >= 1 && form.range <= 40)) throw new Error('Usa un rango entre 1 y 40.')
  const source = form.equation.toLowerCase().replace(/[−–]/g, '-').replace(/²/g, '^2').replace(/³/g, '^3').replace(/θ/g, 'theta').replace(/π/g, 'pi')
  const parts = source.split('=')
  if (source.length > 240 || parts.length !== 2 || parts.some((part) => !part.trim())) {
    throw new Error('Escribe una ecuación de hasta 240 caracteres con una sola igualdad.')
  }
  const polynomial = form.mode !== 'free'
  const cylindrical = !polynomial && form.coordinates === 'cylindrical'
  let nodes: MathNode[]
  try {
    nodes = parts.map((part) => parse(part))
  } catch {
    throw new Error('Revisa los signos y paréntesis de la ecuación.')
  }
  const [left, right] = nodes.map((node) => getTerm(node, cylindrical, polynomial))
  const degree = Math.max(left.degree, right.degree)
  if (form.mode === 'quadric' && degree !== 2) throw new Error('Introduce una ecuación de segundo grado.')
  if (form.mode === 'cubic' && degree !== 3) throw new Error('Introduce una ecuación de tercer grado.')
  return (x, y, z) => left.field(x, y, z) - right.field(x, y, z)
}
