import { describe, expect, it } from 'vitest'
import type { FormMode } from '../../types/graph'
import { buildObjectDefinition } from './objectForms'

const build = (mode: FormMode, ...values: number[]) => buildObjectDefinition({ mode, values: values.map(String) })

describe('geometry forms', () => {
  it('finds a line contained in both non-orthogonal planes', () => {
    const line = build('line-intersection', 2, 1, 0, -5, 1, 0, 1, 2)
    if (line.type !== 'line') throw new Error('Expected a line')
    const [x, y, z] = line.data.point
    const [a, b, c] = line.data.direction
    expect(2 * x + y).toBeCloseTo(5)
    expect(x + z).toBeCloseTo(-2)
    expect(2 * a + b).toBeCloseTo(0)
    expect(a + c).toBeCloseTo(0)
  })

  it('rejects parallel and coincident planes as line definitions', () => {
    expect(() => build('line-intersection', 1, 0, 0, -1, 2, 0, 0, -4)).toThrow('paralelos')
    expect(() => build('line-intersection', 1, 0, 0, -1, 2, 0, 0, -2)).toThrow('coincidentes')
  })

  it('places the example intersection at x = 1 and y = 2', () => {
    const line = build('line-intersection', 1, 0, 0, -1, 0, 1, 0, -2)
    if (line.type !== 'line') throw new Error('Expected a line')
    expect(line.data.point).toEqual([expect.closeTo(1), expect.closeTo(2), expect.closeTo(0)])
    expect(line.data.direction).toEqual([0, 0, 1])
  })

  it('uses fixed coordinates where the symmetric form would divide by zero', () => {
    const line = build('line-continuous', 1, 2, 0, 0, 0, 1)
    expect(line.equation).toBe('x = 1  ·  y = 2')
  })

  it('derives a sphere from general coefficients and validates the radius', () => {
    const sphere = build('sphere-general', -4, 2, -6, 5)
    expect(sphere.data).toMatchObject({ center: [2, -1, 3], radius: 3 })
    expect(sphere.equation).toBe('x² + y² + z² − 4x + 2y − 6z + 5 = 0')
    expect(() => build('sphere-general', 0, 0, 0, 1)).toThrow('radio')
  })

  it('computes the normal through three points and rejects collinear points', () => {
    const plane = build('plane-points', 0, 0, 2, 1, 0, 2, 0, 1, 2)
    expect(plane.data).toMatchObject({ normal: [0, 0, 1], point: [0, 0, 2] })
    expect(() => build('plane-points', 0, 0, 0, 1, 1, 1, 2, 2, 2)).toThrow('misma recta')
  })
})
