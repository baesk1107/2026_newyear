import { Canvas } from '@react-three/fiber'
import { Suspense, useState, useCallback, useEffect, useRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Scene from './components/Scene'
import HtmlOverlay from './components/HtmlOverlay'
import LandingOverlay from './components/LandingOverlay'
import './index.css'

const TRAIL_LENGTH = 18

function CometCursor() {
  const headRef = useRef(null)
  const trailRefs = useRef([])
  const positions = useRef(Array(TRAIL_LENGTH).fill({ x: -100, y: -100 }))
  const currentPos = useRef({ x: -100, y: -100 })
  const animFrame = useRef(null)
  const isMoving = useRef(false)
  const moveTimeout = useRef(null)

  useEffect(() => {
    const handleMouseMove = (e) => {
      currentPos.current = { x: e.clientX, y: e.clientY }
      isMoving.current = true
      if (moveTimeout.current) clearTimeout(moveTimeout.current)
      moveTimeout.current = setTimeout(() => {
        isMoving.current = false
      }, 150)
    }
    window.addEventListener('mousemove', handleMouseMove)

    const animate = () => {
      // Update head position and scale
      if (headRef.current) {
        headRef.current.style.left = currentPos.current.x + 'px'
        headRef.current.style.top = currentPos.current.y + 'px'
        headRef.current.style.transform = isMoving.current
          ? 'translate(-50%, -50%) scale(2)'
          : 'translate(-50%, -50%) scale(1)'
      }

      // Shift trail positions
      const newPositions = [{ ...currentPos.current }]
      for (let i = 0; i < TRAIL_LENGTH - 1; i++) {
        newPositions.push(positions.current[i])
      }
      positions.current = newPositions

      // Update trail elements
      trailRefs.current.forEach((el, i) => {
        if (el) {
          const pos = positions.current[i + 1] || positions.current[i]
          el.style.left = pos.x + 'px'
          el.style.top = pos.y + 'px'
          const progress = (i + 1) / TRAIL_LENGTH
          const opacity = (1 - progress) * 0.9
          const scale = 1 - progress * 0.7
          el.style.opacity = opacity
          el.style.transform = `translate(-50%, -50%) scale(${scale})`
        }
      })

      animFrame.current = requestAnimationFrame(animate)
    }
    animFrame.current = requestAnimationFrame(animate)

    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      if (animFrame.current) cancelAnimationFrame(animFrame.current)
    }
  }, [])

  return (
    <>
      <div ref={headRef} className="comet-head" />
      {Array.from({ length: TRAIL_LENGTH }).map((_, i) => (
        <div
          key={i}
          ref={(el) => (trailRefs.current[i] = el)}
          className="comet-trail"
        />
      ))}
    </>
  )
}

function PlanetNav({ onPlanetClick, activePlanet }) {
  const planets = [
    { id: 'positions', label: '직급', color: '#d6ff70' },
    { id: 'leave', label: '휴가', color: '#ff5096' },
    { id: 'changes', label: '변화', color: '#ff5096' },
    { id: 'maintained', label: '유지', color: '#ff5096' },
    { id: 'benefits', label: '자기계발비', color: '#ff5096' },
    { id: 'support', label: '경조사', color: '#d6ff70' },
  ]

  return (
    <motion.div
      className="planet-nav"
      initial={{ y: 60, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: 0.5, duration: 0.6, ease: 'easeOut' }}
    >
      <button
        className={`nav-home ${!activePlanet ? 'active' : ''}`}
        onClick={() => onPlanetClick(null)}
      >
        HOME
      </button>
      {planets.map((p) => (
        <button
          key={p.id}
          className={`nav-item ${activePlanet === p.id ? 'active' : ''}`}
          style={{ '--accent': p.color }}
          onClick={() => onPlanetClick(p.id)}
        >
          {p.label}
        </button>
      ))}
    </motion.div>
  )
}

function App() {
  const [isLanding, setIsLanding] = useState(true)
  const [activePlanet, setActivePlanet] = useState(null)
  const [earthActive, setEarthActive] = useState(false)

  const handlePlanetClick = useCallback((id) => {
    setEarthActive(false)
    setActivePlanet(prev => prev === id ? null : id)
  }, [])

  const handleEarthClick = useCallback(() => {
    setActivePlanet(null)
    setEarthActive(prev => !prev)
  }, [])

  const handleEnter = useCallback(() => {
    setIsLanding(false)
  }, [])

  return (
    <div style={{ width: '100vw', height: '100vh', position: 'relative', cursor: 'none' }}>
      <CometCursor />

      <Canvas
        shadows
        camera={{ position: [0, 60, 30], fov: 50 }}
        gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
        dpr={[1, 2]}
      >

        <Suspense fallback={null}>
          <Scene
            activePlanet={activePlanet}
            onPlanetClick={handlePlanetClick}
            isLanding={isLanding}
            onEarthClick={handleEarthClick}
            earthActive={earthActive}
          />
        </Suspense>
      </Canvas>

      {/* Landing overlay — logo + 2026 + enter button */}
      <LandingOverlay isLanding={isLanding} onEnter={handleEnter} />

      {/* Planet info panels — only when not landing */}
      {!isLanding && (
        <HtmlOverlay
          activePlanet={activePlanet}
          onClose={() => setActivePlanet(null)}
        />
      )}

      {/* Navigation bar — only when not landing */}
      {!isLanding && (
        <PlanetNav
          onPlanetClick={handlePlanetClick}
          activePlanet={activePlanet}
        />
      )}
    </div>
  )
}

export default App
