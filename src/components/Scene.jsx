import { useRef, useMemo } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Grid, Stars, OrbitControls, Line } from '@react-three/drei'
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing'
import { easing } from 'maath'
import * as THREE from 'three'

import Planet from './Planet'
import EarthGlobe from './EarthGlobe'
import MouseLight from './MouseLight'

// Planet data — orbital parameters around origin
// Orbits are set to non-overlapping radii: 14, 20, 26, 32, 38, 44
const PLANETS = [
    {
        id: 'positions',
        label: '직급',
        orbitRadius: 14,
        orbitSpeed: 0.12,
        orbitInclination: 0.1,
        orbitOffset: Math.PI * 1.2,
        color: '#d6ff70',
        secondaryColor: '#ff5096',
        radius: 1.8,
        wireframe: true,
        speed: 0.18,
    },
    {
        id: 'leave',
        label: '휴가',
        orbitRadius: 20,
        orbitSpeed: 0.09,
        orbitInclination: -0.08,
        orbitOffset: Math.PI * 2.4,
        color: '#ff5096',
        secondaryColor: '#d6ff70',
        radius: 1.5,
        wireframe: false,
        speed: 0.15,
    },
    {
        id: 'changes',
        label: '변화',
        orbitRadius: 26,
        orbitSpeed: 0.07,
        orbitInclination: 0.12,
        orbitOffset: 0,
        color: '#ff5096',
        secondaryColor: '#ff80b4',
        radius: 2.5,
        wireframe: true,
        speed: 0.12,
    },
    {
        id: 'maintained',
        label: '유지',
        orbitRadius: 32,
        orbitSpeed: 0.05,
        orbitInclination: -0.06,
        orbitOffset: Math.PI * 0.6,
        color: '#ff5096',
        secondaryColor: '#d6ff70',
        radius: 2.0,
        wireframe: false,
        speed: 0.1,
    },
    {
        id: 'benefits',
        label: '자기계발비',
        orbitRadius: 38,
        orbitSpeed: 0.04,
        orbitInclination: 0.08,
        orbitOffset: Math.PI * 1.8,
        color: '#ff5096',
        secondaryColor: '#ff80b4',
        radius: 2.2,
        wireframe: true,
        speed: 0.08,
    },
    {
        id: 'support',
        label: '경조사',
        orbitRadius: 44,
        orbitSpeed: 0.03,
        orbitInclination: -0.05,
        orbitOffset: Math.PI * 3.0,
        color: '#d6ff70',
        secondaryColor: '#ff5096',
        radius: 3.0,
        wireframe: true,
        speed: 0.06,
    },
]

// Camera positions
const HOME_POS = new THREE.Vector3(0, 2, 18)
const OVERVIEW_POS = new THREE.Vector3(0, 40, 60)
const LANDING_POS = new THREE.Vector3(0, 60, 30)
const HOME_LOOK = new THREE.Vector3(0, 0, 0)
const LANDING_LOOK = new THREE.Vector3(0, 80, -20)

// Calculate camera position for a given planet
function getCameraTarget(planetPos) {
    const pVec = new THREE.Vector3(...planetPos)
    const dir = pVec.clone().normalize()
    const offset = dir.clone().multiplyScalar(-8).add(new THREE.Vector3(0, 2, 0))
    // Shift camera so planet appears centered (not right-of-center)
    const right = new THREE.Vector3().crossVectors(dir, new THREE.Vector3(0, 1, 0)).normalize()
    offset.add(right.multiplyScalar(-10.0))
    return pVec.clone().add(offset)
}

// Calculate current orbital position
function getOrbitalPosition(planet, time) {
    const angle = time * planet.orbitSpeed + planet.orbitOffset
    const x = Math.cos(angle) * planet.orbitRadius
    const z = Math.sin(angle) * planet.orbitRadius
    const y = Math.sin(angle * 0.5) * planet.orbitRadius * Math.sin(planet.orbitInclination)
    return [x, y, z]
}

// Generate orbit path points for a given planet
function generateOrbitPath(planet, segments = 128) {
    const points = []
    for (let i = 0; i <= segments; i++) {
        const angle = (i / segments) * Math.PI * 2
        const x = Math.cos(angle) * planet.orbitRadius
        const z = Math.sin(angle) * planet.orbitRadius
        const y = Math.sin(angle * 0.5) * planet.orbitRadius * Math.sin(planet.orbitInclination)
        points.push(new THREE.Vector3(x, y, z))
    }
    return points
}



export default function Scene({ activePlanet, onPlanetClick, isLanding, onEarthClick, earthActive }) {
    const { camera } = useThree()
    const controlsRef = useRef()
    const cameraTargetPos = useRef(LANDING_POS.clone())
    const cameraLookAt = useRef(HOME_LOOK.clone())
    const currentLookAt = useRef(HOME_LOOK.clone())
    const planetPositions = useRef({})
    const elapsedTime = useRef(0)
    const prevActivePlanet = useRef(null)
    const returningToOverview = useRef(false)
    const returnTimer = useRef(0)
    const enteringFromLanding = useRef(false)
    const enterTimer = useRef(0)
    const prevIsLanding = useRef(isLanding)
    const earthZoomDone = useRef(false)
    const prevEarthActive = useRef(earthActive)

    // Detect transition from planet → idle to trigger overview zoom-out
    if (prevActivePlanet.current && !activePlanet && !isLanding) {
        returningToOverview.current = true
        returnTimer.current = 0
    }
    prevActivePlanet.current = activePlanet

    // Detect transition from landing → main to fly camera to overview
    if (prevIsLanding.current && !isLanding) {
        enteringFromLanding.current = true
        enterTimer.current = 0
    }
    prevIsLanding.current = isLanding

    // Reset earth zoom flag when earthActive changes
    if (earthActive && !prevEarthActive.current) {
        earthZoomDone.current = false
    }
    if (!earthActive && prevEarthActive.current) {
        earthZoomDone.current = false
    }
    prevEarthActive.current = earthActive

    const isControlled = !isLanding && !activePlanet && !earthActive && !returningToOverview.current && !enteringFromLanding.current

    useFrame((state, delta) => {
        elapsedTime.current += delta

        // Update planet positions (orbital motion)
        PLANETS.forEach(planet => {
            planetPositions.current[planet.id] = getOrbitalPosition(planet, elapsedTime.current)
        })

        // Determine camera target based on state
        if (isLanding) {
            cameraTargetPos.current.copy(LANDING_POS)
            cameraLookAt.current.copy(LANDING_LOOK)
        } else if (activePlanet) {
            const planet = PLANETS.find(p => p.id === activePlanet)
            if (planet) {
                const pos = planetPositions.current[planet.id]
                if (pos) {
                    const planetPos = new THREE.Vector3(...pos)
                    cameraTargetPos.current.copy(getCameraTarget(pos))
                    cameraLookAt.current.copy(planetPos)
                }
            }
        } else if (earthActive) {
            // Zoom into Earth — rotated 90° right for Pacific/Asia view
            cameraTargetPos.current.set(-6, 2, -2)
            cameraLookAt.current.set(0, 0.5, 0)
        } else if (returningToOverview.current) {
            // Zoom out to overview when closing planet
            cameraTargetPos.current.copy(OVERVIEW_POS)
            cameraLookAt.current.copy(HOME_LOOK)
            returnTimer.current += delta
            // After 2 seconds, hand control to user
            if (returnTimer.current > 2) {
                returningToOverview.current = false
            }
        } else if (enteringFromLanding.current) {
            // Fly from landing position to overview showing the planetary system
            cameraTargetPos.current.copy(OVERVIEW_POS)
            cameraLookAt.current.copy(HOME_LOOK)
            enterTimer.current += delta
            // After 2.5 seconds, hand control to user
            if (enterTimer.current > 2.5) {
                enteringFromLanding.current = false
            }
        }

        // Only animate camera when NOT in user-controlled idle mode
        // When earthActive, only animate for initial zoom then let orbit controls take over
        const shouldAnimateCamera = earthActive
            ? !earthZoomDone.current
            : !isControlled
        if (shouldAnimateCamera) {
            const dampSpeed = isLanding ? 0.8 : activePlanet ? 1.2 : earthActive ? 1.0 : enteringFromLanding.current ? 0.6 : returningToOverview.current ? 0.8 : 0.4
            easing.damp3(camera.position, cameraTargetPos.current, dampSpeed, delta)

            currentLookAt.current.lerp(cameraLookAt.current, Math.min(delta * 2.0, 1))
            camera.lookAt(currentLookAt.current)

            // Mark earth zoom as done once camera is close enough
            if (earthActive && camera.position.distanceTo(cameraTargetPos.current) < 1.5) {
                earthZoomDone.current = true
            }

            // Sync OrbitControls target so there's no jump when user regains control
            if (controlsRef.current) {
                controlsRef.current.target.copy(currentLookAt.current)
                controlsRef.current.update()
            }
        }
    })

    // Pre-compute orbit paths
    const orbitPaths = useMemo(() => {
        return PLANETS.map(planet => ({
            id: planet.id,
            points: generateOrbitPath(planet),
            color: planet.color,
        }))
    }, [])

    return (
        <>
            <OrbitControls
                ref={controlsRef}
                enabled={isControlled || earthActive}
                enablePan={false}
                enableZoom={true}
                enableRotate={true}
                minDistance={8}
                maxDistance={100}
                rotateSpeed={0.5}
                zoomSpeed={0.6}
                target={[0, 0, 0]}
                makeDefault
            />



            <ambientLight intensity={0.15} />
            <directionalLight position={[5, 10, 5]} intensity={0.3} color="#ff5096" />
            <MouseLight />

            <EffectComposer disableNormalPass>
                <Bloom
                    luminanceThreshold={0.15}
                    mipmapBlur
                    intensity={2.0}
                    radius={0.6}
                />
                <Vignette eskil={false} offset={0.1} darkness={0.8} />
            </EffectComposer>

            {/* Floor Grid — main color */}
            <Grid
                args={[300, 300]}
                cellSize={1.5}
                cellThickness={0.8}
                cellColor="#1a0a15"
                sectionSize={8}
                sectionThickness={1.2}
                sectionColor="#ff5096"
                fadeDistance={120}
                fadeStrength={1.5}
                followCamera={false}
                infiniteGrid
                position={[0, -6, 0]}
            />

            {/* Ceiling grid — sub color accent */}
            <Grid
                args={[300, 300]}
                cellSize={1.5}
                cellThickness={0.6}
                cellColor="#0a1a0a"
                sectionSize={8}
                sectionThickness={1}
                sectionColor="rgba(214, 255, 112, 0.4)"
                fadeDistance={100}
                fadeStrength={2}
                followCamera={false}
                infiniteGrid
                position={[0, 20, 0]}
                rotation={[Math.PI, 0, 0]}
            />

            {/* Starfield — dense particles */}
            <Stars
                radius={200}
                depth={120}
                count={40000}
                factor={9}
                saturation={0.3}
                fade
                speed={0.4}
            />
            {/* Secondary smaller star layer for depth */}
            <Stars
                radius={100}
                depth={60}
                count={15000}
                factor={4}
                saturation={0.1}
                fade
                speed={0.2}
            />

            {/* ====== Orbital Paths ====== */}
            {orbitPaths.map(orbit => (
                <Line
                    key={orbit.id}
                    points={orbit.points}
                    color={orbit.color}
                    lineWidth={0.5}
                    transparent
                    opacity={0.15}
                />
            ))}

            {/* ====== Orbiting Planets ====== */}
            {PLANETS.map((planet) => (
                <OrbitalPlanet
                    key={planet.id}
                    planet={planet}
                    active={activePlanet === planet.id}
                    onClick={onPlanetClick}
                    time={elapsedTime}
                />
            ))}

            {/* Earth Globe at center */}
            <EarthGlobe onClick={onEarthClick} active={earthActive} />

            {/* Distant decorative planets for depth */}
            <Planet position={[-50, -15, -60]} radius={5} color="#2a0a1a" secondaryColor="#3a1a2a" wireframe speed={0.02} />
            <Planet position={[60, 20, -50]} radius={4} color="#1a2a0a" secondaryColor="#2a3a1a" wireframe speed={0.03} />
            <Planet position={[0, -20, 60]} radius={6} color="#1a0a1a" secondaryColor="#2a0a2a" wireframe speed={0.015} />
        </>
    )
}

// Wrapper component that handles orbital movement
function OrbitalPlanet({ planet, active, onClick, time }) {
    const groupRef = useRef()

    useFrame(() => {
        if (groupRef.current) {
            const pos = getOrbitalPosition(planet, time.current)
            groupRef.current.position.set(...pos)
        }
    })

    return (
        <group ref={groupRef}>
            <Planet
                radius={planet.radius}
                color={planet.color}
                secondaryColor={planet.secondaryColor}
                wireframe={planet.wireframe}
                speed={planet.speed}
                label={planet.label}
                sectionId={planet.id}
                active={active}
                onClick={onClick}
            />
        </group>
    )
}
