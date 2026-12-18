import { Box, CircleDot, Eye, Grid3X3, PanelRightClose, PanelRightOpen, RotateCcw, Settings2, Square } from 'lucide-react'
import { useState } from 'react'
import { useGraphStore } from '../../store/useGraphStore'
import type { CameraView } from '../../types/graph'
import { IconButton } from './IconButton'

const views: { id: CameraView; label: string }[] = [
  { id: 'iso', label: 'Isométrica' }, { id: 'front', label: 'Frontal' }, { id: 'side', label: 'Lateral' }, { id: 'top', label: 'Superior' },
]

export const ViewControls = () => {
  const [viewIndex, setViewIndex] = useState(0)
  const requestView = useGraphStore((state) => state.requestView)
  const sidebarOpen = useGraphStore((state) => state.sidebarOpen)
  const setSidebarOpen = useGraphStore((state) => state.setSidebarOpen)
  const optionsOpen = useGraphStore((state) => state.optionsOpen)
  const setOptionsOpen = useGraphStore((state) => state.setOptionsOpen)
  const toggleSidebar = () => setSidebarOpen(!sidebarOpen)
  const cycleView = () => {
    const next = (viewIndex + 1) % views.length
    setViewIndex(next)
    requestView(views[next].id)
  }
  return (
    <header className="topbar">
      <div className="brand"><span className="brand-mark" />Vectoria <small>LAB · 3D</small></div>
      <div className="topbar-actions">
        <IconButton label={sidebarOpen ? 'Contraer panel' : 'Abrir panel'} onClick={toggleSidebar}>{sidebarOpen ? <PanelRightClose size={16} /> : <PanelRightOpen size={16} />}</IconButton>
        <IconButton label="Restaurar cámara" onClick={() => requestView('iso')}><RotateCcw size={16} /></IconButton>
        <IconButton label={`Vista: ${views[viewIndex].label}`} onClick={cycleView}><Box size={16} /></IconButton>
        <IconButton label="Opciones de escena" active={optionsOpen} onClick={() => setOptionsOpen(!optionsOpen)}><Settings2 size={16} /></IconButton>
      </div>
      {optionsOpen && <SceneOptions />}
    </header>
  )
}

const SceneOptions = () => {
  const display = useGraphStore((state) => state.display)
  const toggleAxis = useGraphStore((state) => state.toggleAxis)
  const togglePlane = useGraphStore((state) => state.togglePlane)
  const toggleGrid = useGraphStore((state) => state.toggleGrid)
  const requestView = useGraphStore((state) => state.requestView)
  return (
    <div className="scene-options">
      <div className="option-row"><span>Ejes</span>{(['x', 'y', 'z'] as const).map((axis) => <button key={axis} className={display.axes[axis] ? 'is-active' : ''} onClick={() => toggleAxis(axis)}>{axis.toUpperCase()}</button>)}</div>
      <div className="option-row"><span>Planos</span>{(['xy', 'xz', 'yz'] as const).map((plane) => <button key={plane} className={display.planes[plane] ? 'is-active' : ''} onClick={() => togglePlane(plane)}>{plane.toUpperCase()}</button>)}</div>
      <div className="option-row"><span>Cuadrícula</span><IconButton label="Mostrar cuadrícula" active={display.grid} onClick={toggleGrid}><Grid3X3 size={15} /></IconButton></div>
      <div className="view-grid">
        <button onClick={() => requestView('front')}><Square size={13} /> Frente</button>
        <button onClick={() => requestView('side')}><Eye size={13} /> Lado</button>
        <button onClick={() => requestView('top')}><CircleDot size={13} /> Arriba</button>
        <button onClick={() => requestView('iso')}><Box size={13} /> Iso</button>
      </div>
    </div>
  )
}
