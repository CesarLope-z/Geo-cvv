import { useEffect, useState } from 'react'
import { GraphScene } from './components/scene/GraphScene'
import { ObjectCreation } from './components/ui/ObjectCreation'
import { ObjectInspector } from './components/ui/ObjectInspector'
import { ObjectList } from './components/ui/ObjectList'
import { ViewControls } from './components/ui/ViewControls'
import { useGraphStore } from './store/useGraphStore'

export default function App() {
  const sidebarOpen = useGraphStore((state) => state.sidebarOpen)
  const setSidebarOpen = useGraphStore((state) => state.setSidebarOpen)
  const clearSelection = useGraphStore((state) => state.clearSelection)
  const [introVisible, setIntroVisible] = useState(true)
  useEffect(() => {
    if (window.innerWidth < 640) setSidebarOpen(false)
    const timer = window.setTimeout(() => setIntroVisible(false), 2600)
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === 'Escape') clearSelection() }
    window.addEventListener('keydown', onKeyDown)
    return () => { window.clearTimeout(timer); window.removeEventListener('keydown', onKeyDown) }
  }, [clearSelection, setSidebarOpen])
  return (
    <main className={`app-shell ${sidebarOpen ? 'has-object-list' : ''}`}>
      <ViewControls />
      <section className={`viewport ${sidebarOpen ? 'with-sidebar' : ''}`}>
        <GraphScene />
        <ObjectCreation />
      </section>
      <aside className={`sidebar ${sidebarOpen ? 'open' : 'closed'}`} inert={!sidebarOpen}>
        <ObjectList />
        <div className="sidebar-foot"><span>LOCAL</span><i /> escena sincronizada</div>
      </aside>
      <ObjectInspector />
      {introVisible && <div className="intro-toast"><span>◎</span><strong>Explora la escena</strong><small>Selecciona · orbita · marca</small></div>}
    </main>
  )
}
