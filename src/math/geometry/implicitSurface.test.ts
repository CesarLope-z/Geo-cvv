import { describe, expect, it } from 'vitest'
import type { SurfaceForm } from '../../types/graph'
import { compileSurface } from '../parsers/surface'
import { meshImplicitSurface } from './implicitSurface'

const compile = (equation: string, options: Partial<SurfaceForm> = {}) =>
  compileSurface({ equation, mode: 'free', coordinates: 'cartesian', range: 5, ...options })

describe('exercise surfaces', () => {
  it('converts cylindrical coordinates to a cylindrical surface', () => {
    const field = compile('r = 2', { coordinates: 'cylindrical' })
    expect(field(0, 2, 3)).toBe(0)
    const vertices = meshImplicitSurface(field, 3, 18)
    expect(vertices.length).toBeGreaterThan(0)
    for (let i = 0; i < vertices.length; i += 3) {
      expect(Math.hypot(vertices[i], vertices[i + 1])).toBeCloseTo(2, 1)
    }
  })

  it('plots a quadric and a cubic and checks their degrees', () => {
    const quadric = compile('x² + y² - z² = 1', { mode: 'quadric' })
    expect(quadric(1, 0, 0)).toBe(0)
    const cubic = compile('z = x^3 - 3*x*y^2', { mode: 'cubic' })
    expect(cubic(2, 1, 2)).toBe(0)
    expect(meshImplicitSurface(cubic, 3, 18).length).toBeGreaterThan(0)
    expect(() => compile('z = x^3', { mode: 'quadric' })).toThrow('segundo grado')
  })

  it('rejects unsupported syntax and does not mesh a pole', () => {
    expect(() => compile('a = x')).toThrow()
    expect(() => compile('constructor(x) = 1')).toThrow()
    expect(meshImplicitSurface(compile('1 / x = 0'), 3, 17).length).toBe(0)
  })
})
