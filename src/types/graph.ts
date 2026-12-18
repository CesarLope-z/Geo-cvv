export type GraphObjectType = 'sphere' | 'plane' | 'line'
export type SurfaceMode = 'free' | 'quadric' | 'cubic'
export type QuickTool = GraphObjectType | SurfaceMode | 'point'
export type QuickTools = [QuickTool, QuickTool, QuickTool]
export type SurfaceForm = {
  mode: SurfaceMode
  equation: string
  coordinates: 'cartesian' | 'cylindrical'
  range: number
}
export type Vec3 = [number, number, number]
export type FormMode =
  | 'line-parametric' | 'line-continuous' | 'line-points' | 'line-intersection'
  | 'plane-general' | 'plane-normal' | 'plane-parametric' | 'plane-points'
  | 'sphere-canonical' | 'sphere-general'
export type ObjectForm = { mode: FormMode; values: string[] }

export interface AxisIntersection {
  axis: 'x' | 'y' | 'z'
  points: Vec3[]
}

interface GraphObjectBase {
  id: string
  name: string
  type: GraphObjectType | 'point' | 'surface'
  equation: string
  color: string
  opacity: number
  visible: boolean
  form?: ObjectForm
}

export interface SphereGraphObject extends GraphObjectBase {
  type: 'sphere'
  center: Vec3
  radius: number
  intersections: AxisIntersection[]
}

export interface PlaneGraphObject extends GraphObjectBase {
  type: 'plane'
  normal: Vec3
  point: Vec3
  intercepts: AxisIntersection[]
  normalizedEquation: string
  size: number
  showInternalGrid: boolean
}

export interface LineGraphObject extends GraphObjectBase {
  type: 'line'
  point: Vec3
  direction: Vec3
  parametricEquation: string
  extent: number
  showArrow: boolean
}

export interface SurfaceGraphObject extends GraphObjectBase {
  type: 'surface'
  surface: SurfaceForm
}

export interface PointGraphObject extends GraphObjectBase {
  type: 'point'
  point: Vec3
}

export type BasicGraphObject = SphereGraphObject | PlaneGraphObject | LineGraphObject
export type GraphObject = BasicGraphObject | SurfaceGraphObject | PointGraphObject

export interface PointMarkerData {
  id: string
  objectId: string
  position: Vec3
}

export type CameraView = 'iso' | 'front' | 'side' | 'top'

export interface DisplaySettings {
  axes: { x: boolean; y: boolean; z: boolean }
  planes: { xy: boolean; xz: boolean; yz: boolean }
  grid: boolean
}

