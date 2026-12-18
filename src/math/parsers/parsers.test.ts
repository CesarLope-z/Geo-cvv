import { describe, expect, it } from 'vitest'
import { parseSphere } from './sphere'
import { parsePlane } from './plane'
import { parseLine } from './line'

describe('parseSphere', () => {
  it('extracts center and radius from translated form', () => {
    const sphere = parseSphere('(x - 2)^2 + (y + 1)^2 + (z - 3)^2 = 9')
    expect(sphere.center).toEqual([2, -1, 3])
    expect(sphere.radius).toBe(3)
  })

  it('accepts a sphere at the origin', () => {
    const sphere = parseSphere('x^2 + y^2 + z^2 = 16')
    expect(sphere.center).toEqual([0, 0, 0])
    expect(sphere.radius).toBe(4)
  })
})

describe('parsePlane', () => {
  it('extracts a normal and intercepts', () => {
    const plane = parsePlane('2x + 3y - z = 6')
    expect(plane.normal).toEqual([2, 3, -1])
    expect(plane.intercepts).toHaveLength(3)
  })

  it('accepts solved form', () => {
    expect(parsePlane('z = 2x - y + 1').normal).toEqual([-2, 1, 1])
  })
})

describe('parseLine', () => {
  it('accepts tuple form', () => {
    const line = parseLine('(x, y, z) = (1, 2, 0) + t(2, -1, 3)')
    expect(line.point).toEqual([1, 2, 0])
    expect(line.direction).toEqual([2, -1, 3])
  })

  it('accepts three component equations', () => {
    const line = parseLine('x = 1 + 2t\ny = 2 - t\nz = 3t')
    expect(line.point).toEqual([1, 2, 0])
    expect(line.direction).toEqual([2, -1, 3])
  })
})
