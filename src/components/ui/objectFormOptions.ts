import { Diamond, Globe, Slash, type LucideIcon } from 'lucide-react'
import type { FormMode, GraphObjectType, ObjectForm } from '../../types/graph'

export const shapeTypes = ['line', 'plane', 'sphere'] as const

export const shapeOptions = {
  line: { name: 'Recta', icon: Slash, modes: ['line-parametric', 'line-continuous', 'line-points', 'line-intersection'] },
  plane: { name: 'Plano', icon: Diamond, modes: ['plane-general', 'plane-normal', 'plane-parametric', 'plane-points'] },
  sphere: { name: 'Esfera', icon: Globe, modes: ['sphere-canonical', 'sphere-general'] },
} satisfies Record<GraphObjectType, { name: string; icon: LucideIcon; modes: FormMode[] }>

interface FieldGroup { name: string; labels: string[] }
interface FormOption { name: string; template: string; groups: FieldGroup[]; example: string[] }

const group = (name: string, ...labels: string[]): FieldGroup => ({ name, labels })
const point = (name: string) => group(name, 'x', 'y', 'z')
const coefficients = (name: string) => group(name, 'A', 'B', 'C', 'D')
const lineGroups = [group('Punto P', 'x₀', 'y₀', 'z₀'), group('Vector director', 'a', 'b', 'c')]

export const formOptions: Record<FormMode, FormOption> = {
  'line-parametric': {
    name: 'Paramétrica / vectorial',
    template: '(x, y, z) = P + t(a, b, c)',
    groups: lineGroups,
    example: ['1', '2', '0', '2', '−1', '3'],
  },
  'line-continuous': {
    name: 'Canónica / simétrica',
    template: '(x − x₀)/a = (y − y₀)/b = (z − z₀)/c',
    groups: lineGroups,
    example: ['1', '2', '0', '2', '−1', '3'],
  },
  'line-points': {
    name: 'Por dos puntos',
    template: '(x, y, z) = P + t(Q − P)',
    groups: [point('Punto P'), point('Punto Q')],
    example: ['0', '0', '0', '2', '1', '3'],
  },
  'line-intersection': {
    name: 'Intersección de planos',
    template: 'Ax + By + Cz + D = 0  ·  para cada plano',
    groups: [coefficients('Plano 1'), coefficients('Plano 2')],
    example: ['1', '0', '0', '−1', '0', '1', '0', '−2'],
  },
  'plane-general': {
    name: 'General',
    template: 'Ax + By + Cz + D = 0',
    groups: [coefficients('Coeficientes')],
    example: ['2', '3', '−1', '−6'],
  },
  'plane-normal': {
    name: 'Punto y normal',
    template: 'n · ((x, y, z) − P) = 0',
    groups: [point('Punto P'), group('Vector normal n', 'a', 'b', 'c')],
    example: ['0', '0', '1', '2', '1', '−1'],
  },
  'plane-parametric': {
    name: 'Paramétrica / vectorial',
    template: '(x, y, z) = P + su + tv',
    groups: [point('Punto P'), point('Vector u'), point('Vector v')],
    example: ['0', '0', '1', '1', '0', '1', '0', '1', '1'],
  },
  'plane-points': {
    name: 'Por tres puntos',
    template: '(x, y, z) = P + s(Q − P) + t(R − P)',
    groups: [point('Punto P'), point('Punto Q'), point('Punto R')],
    example: ['0', '0', '1', '1', '0', '0', '0', '1', '0'],
  },
  'sphere-canonical': {
    name: 'Canónica',
    template: '(x − h)² + (y − k)² + (z − l)² = r²',
    groups: [group('Centro', 'h', 'k', 'l'), group('Radio', 'r')],
    example: ['2', '−1', '3', '3'],
  },
  'sphere-general': {
    name: 'General',
    template: 'x² + y² + z² + Ax + By + Cz + D = 0',
    groups: [coefficients('Coeficientes')],
    example: ['−4', '2', '−6', '5'],
  },
}

export const emptyForm = (mode: FormMode): ObjectForm => ({
  mode,
  values: formOptions[mode].example.map(() => ''),
})
