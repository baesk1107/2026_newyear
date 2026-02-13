import { useRef, useCallback, useState, useMemo, useEffect } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { useGLTF, Html, Line } from '@react-three/drei'
import * as THREE from 'three'
import { easing } from 'maath'

// Convert lat/long (degrees) to 3D position on a sphere
// lonOffset adjusts for the Earth model's texture orientation
function latLongToVector3(lat, lon, radius, lonOffset = 0) {
    const latRad = lat * (Math.PI / 180)
    const lonRad = (lon + lonOffset) * (Math.PI / 180)
    const x = radius * Math.cos(latRad) * Math.sin(lonRad)
    const y = radius * Math.sin(latRad)
    const z = radius * Math.cos(latRad) * Math.cos(lonRad)
    return new THREE.Vector3(x, y, z)
}

const EARTH_RADIUS = 3.0

const MARKERS = [
    {
        id: 'korea',
        label: '한국',
        lat: 37.5665,
        lon: 126.9780,
        type: 'symbol',
        isHub: true,
    },
    {
        id: 'china',
        label: '중국',
        lat: 35.8617,
        lon: 104.1954,
        type: 'export',
    },
    {
        id: 'japan',
        label: '일본',
        lat: 36.2048,
        lon: 138.2529,
        type: 'export',
    },
    {
        id: 'singapore',
        label: '싱가포르',
        lat: 1.3521,
        lon: 103.8198,
        type: 'export',
    },
    {
        id: 'hongkong',
        label: '홍콩',
        lat: 22.3193,
        lon: 114.1694,
        type: 'export',
    },
    {
        id: 'la',
        label: 'LA',
        subtitle: 'Future Market',
        lat: 34.0522,
        lon: -118.2437,
        type: 'future',
    },
]

function MarkerPoint({ marker, hubPos, earthRadius, showLines }) {
    const pos = useMemo(
        () => latLongToVector3(marker.lat, marker.lon, earthRadius * 1.02),
        [marker.lat, marker.lon, earthRadius]
    )

    const linePoints = useMemo(() => {
        if (!showLines || marker.isHub || !hubPos) return null
        const start = hubPos.clone()
        const end = pos.clone()
        const points = []
        const segments = 40
        for (let i = 0; i <= segments; i++) {
            const t = i / segments
            const point = start.clone().lerp(end, t)
            const lift = 1.0 + Math.sin(t * Math.PI) * 0.3
            point.normalize().multiplyScalar(earthRadius * 1.02 * lift)
            points.push(point)
        }
        return points
    }, [hubPos, pos, earthRadius, showLines, marker.isHub])

    const isFuture = marker.type === 'future'
    const isSymbol = marker.type === 'symbol'

    return (
        <group>
            {linePoints && (
                <Line
                    points={linePoints}
                    color={isFuture ? '#ff5096' : '#ffffff'}
                    lineWidth={1.5}
                    transparent
                    opacity={0.6}
                    dashed={isFuture}
                    dashSize={0.15}
                    dashScale={1}
                    gapSize={0.08}
                />
            )}

            <mesh position={pos}>
                <sphereGeometry args={[isSymbol ? 0.12 : 0.07, 16, 16]} />
                <meshBasicMaterial
                    color={isFuture ? '#ff5096' : isSymbol ? '#ff5096' : '#ffffff'}
                />
            </mesh>

            <mesh position={pos}>
                <sphereGeometry args={[isSymbol ? 0.2 : 0.12, 16, 16]} />
                <meshBasicMaterial
                    color={isFuture ? '#ff5096' : isSymbol ? '#ff5096' : '#ffffff'}
                    transparent
                    opacity={0.15}
                />
            </mesh>

            <Html
                position={pos}
                center
                distanceFactor={15}
                style={{
                    pointerEvents: 'none',
                    transform: 'translateY(-22px)',
                    whiteSpace: 'nowrap',
                }}
            >
                <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '2px',
                }}>
                    {isSymbol && (
                        <div style={{
                            width: '32px',
                            height: '32px',
                            borderRadius: '50%',
                            overflow: 'hidden',
                            border: '2px solid #ff5096',
                            boxShadow: '0 0 12px rgba(255, 80, 150, 0.4)',
                            marginBottom: '2px',
                        }}>
                            <img
                                src="/symbol.png"
                                alt="O-Seven"
                                style={{
                                    width: '100%',
                                    height: '100%',
                                    objectFit: 'cover',
                                    display: 'block',
                                }}
                            />
                        </div>
                    )}
                    <span style={{
                        fontSize: '11px',
                        fontWeight: 600,
                        color: isFuture ? '#ff5096' : '#ffffff',
                        textShadow: '0 0 8px rgba(0,0,0,0.9), 0 0 16px rgba(0,0,0,0.6)',
                        letterSpacing: '0.05em',
                        fontFamily: "'Pretendard Variable', sans-serif",
                    }}>
                        {marker.label}
                    </span>
                    {marker.subtitle && (
                        <span style={{
                            fontSize: '8px',
                            fontWeight: 400,
                            color: '#ff5096',
                            letterSpacing: '0.1em',
                            textTransform: 'uppercase',
                            opacity: 0.8,
                            fontFamily: "'Poppins', sans-serif",
                        }}>
                            {marker.subtitle}
                        </span>
                    )}
                </div>
            </Html>
        </group>
    )
}


export default function EarthGlobe({ onClick, active = false }) {
    const groupRef = useRef()
    const earthRef = useRef()
    const glowRef = useRef()
    const [hovered, setHovered] = useState(false)
    const { gl } = useThree()

    const { scene } = useGLTF('/earth.glb')
    const clonedScene = useMemo(() => scene.clone(), [scene])

    // Compute center offset synchronously so model is centered at origin
    const centerOffset = useMemo(() => {
        const box = new THREE.Box3().setFromObject(clonedScene)
        const center = box.getCenter(new THREE.Vector3())
        return center.negate()
    }, [clonedScene])

    const pointerDownPos = useRef({ x: 0, y: 0 })

    const handlePointerOver = useCallback(() => {
        setHovered(true)
        gl.domElement.style.cursor = 'pointer'
    }, [gl])

    const handlePointerOut = useCallback(() => {
        setHovered(false)
        gl.domElement.style.cursor = 'none'
    }, [gl])

    const handlePointerDown = useCallback((e) => {
        pointerDownPos.current = { x: e.clientX, y: e.clientY }
    }, [])

    const handleClick = useCallback((e) => {
        e.stopPropagation()
        // Only trigger click if pointer didn't move much (not a drag)
        const dx = e.clientX - pointerDownPos.current.x
        const dy = e.clientY - pointerDownPos.current.y
        const dist = Math.sqrt(dx * dx + dy * dy)
        if (dist < 5 && onClick) onClick()
    }, [onClick])

    const hubPos = useMemo(
        () => latLongToVector3(37.5665, 126.9780, EARTH_RADIUS * 1.02),
        []
    )

    useFrame((state, delta) => {
        if (earthRef.current && !active) {
            earthRef.current.rotation.y += delta * 0.1
        }

        if (glowRef.current) {
            const pulse = Math.sin(state.clock.elapsedTime * 1.5) * 0.15 + 1
            glowRef.current.scale.setScalar(pulse)
        }

        if (groupRef.current) {
            const targetScale = active ? 1.3 : hovered ? 1.1 : 1
            easing.damp3(groupRef.current.scale, targetScale, 0.25, delta)
        }
    })

    return (
        <group ref={groupRef} position={[0, 0, 0]}>
            <mesh
                onPointerOver={handlePointerOver}
                onPointerOut={handlePointerOut}
                onPointerDown={handlePointerDown}
                onClick={handleClick}
            >
                <sphereGeometry args={[EARTH_RADIUS * 1.5, 16, 16]} />
                <meshBasicMaterial visible={false} />
            </mesh>

            <group ref={earthRef}>
                <primitive
                    object={clonedScene}
                    position={[centerOffset.x * EARTH_RADIUS, centerOffset.y * EARTH_RADIUS, centerOffset.z * EARTH_RADIUS]}
                    scale={[EARTH_RADIUS, EARTH_RADIUS, EARTH_RADIUS]}
                />
                {/* Markers inside earth group so they rotate with the globe */}
                {active && MARKERS.map((marker) => (
                    <MarkerPoint
                        key={marker.id}
                        marker={marker}
                        hubPos={hubPos}
                        earthRadius={EARTH_RADIUS}
                        showLines={true}
                    />
                ))}
            </group>

            <mesh ref={glowRef}>
                <sphereGeometry args={[EARTH_RADIUS * 0.4, 32, 32]} />
                <meshBasicMaterial
                    color="#4488ff"
                    transparent
                    opacity={hovered || active ? 0.15 : 0.05}
                />
            </mesh>

            <mesh>
                <sphereGeometry args={[EARTH_RADIUS * 1.05, 64, 64]} />
                <meshBasicMaterial
                    color="#4488ff"
                    transparent
                    opacity={0.05}
                    side={THREE.BackSide}
                />
            </mesh>

            {(hovered || active) && (
                <mesh rotation={[Math.PI / 2, 0, 0]}>
                    <ringGeometry args={[EARTH_RADIUS * 1.4, EARTH_RADIUS * 1.45, 64]} />
                    <meshBasicMaterial
                        color="#ff5096"
                        transparent
                        opacity={0.35}
                        side={THREE.DoubleSide}
                    />
                </mesh>
            )}
        </group>
    )
}

useGLTF.preload('/earth.glb')
