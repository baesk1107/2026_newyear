import React, { useRef, useState, useCallback, useMemo } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Text } from '@react-three/drei'
import * as THREE from 'three'
import { easing } from 'maath'

export default function Planet({
    radius = 2,
    color = '#ff5096',
    secondaryColor = '#d6ff70',
    wireframe = true,
    speed = 0.15,
    label = '',
    active = false,
    onClick,
    sectionId,
    ...props
}) {
    const groupRef = useRef()
    const meshRef = useRef()
    const glowRef = useRef()
    const labelRef = useRef()
    const [hovered, setHovered] = useState(false)
    const { gl } = useThree()

    const handlePointerOver = useCallback(() => {
        setHovered(true)
        gl.domElement.style.cursor = 'pointer'
    }, [gl])

    const handlePointerOut = useCallback(() => {
        setHovered(false)
        gl.domElement.style.cursor = 'none'
    }, [gl])

    const handleClick = useCallback((e) => {
        e.stopPropagation()
        if (onClick) onClick(sectionId)
    }, [onClick, sectionId])

    useFrame((state, delta) => {
        if (meshRef.current) {
            meshRef.current.rotation.y += delta * speed
            meshRef.current.rotation.x += delta * speed * 0.3
        }

        // Glow pulse
        if (glowRef.current) {
            const pulseSpeed = active ? 2.8 : 1.4
            const pulseAmp = active ? 0.5 : 0.3
            const pulse = Math.sin(state.clock.elapsedTime * pulseSpeed) * pulseAmp + 1
            glowRef.current.scale.setScalar(pulse)
        }

        // Hover / active scale
        if (groupRef.current) {
            const targetScale = active ? 1.15 : hovered ? 1.1 : 1
            easing.damp3(groupRef.current.scale, targetScale, 0.2, delta)
        }

        // Label look at camera
        if (labelRef.current) {
            labelRef.current.quaternion.copy(state.camera.quaternion)
        }
    })

    return (
        <group ref={groupRef} {...props}>
            {/* Click target */}
            <mesh
                onPointerOver={handlePointerOver}
                onPointerOut={handlePointerOut}
                onClick={handleClick}
            >
                <sphereGeometry args={[radius * 1.8, 8, 8]} />
                <meshBasicMaterial visible={false} />
            </mesh>

            {/* Core planet */}
            <mesh ref={meshRef}>
                <icosahedronGeometry args={[radius, wireframe ? 3 : 8]} />
                <meshStandardMaterial
                    color="#000005"
                    emissive={color}
                    emissiveIntensity={hovered || active ? 2.5 : 1.5}
                    wireframe={wireframe}
                    transparent
                    opacity={wireframe ? 0.9 : 1}
                />
            </mesh>

            {/* Inner glow sphere */}
            <mesh ref={glowRef}>
                <sphereGeometry args={[radius * 0.4, 32, 32]} />
                <meshBasicMaterial
                    color={color}
                    transparent
                    opacity={hovered || active ? 0.35 : 0.15}
                />
            </mesh>

            {/* Label with connector line — hidden when active */}
            {label && !active && (
                <group ref={labelRef}>
                    {/* Angled connector line from planet edge to label */}
                    <line>
                        <bufferGeometry>
                            <bufferAttribute
                                attach="attributes-position"
                                count={3}
                                array={new Float32Array([
                                    radius * 0.7, radius * 0.7, 0,
                                    radius * 1.2, radius * 1.5, 0,
                                    radius * 2.8, radius * 1.5, 0,
                                ])}
                                itemSize={3}
                            />
                        </bufferGeometry>
                        <lineBasicMaterial color={color} transparent opacity={0.6} />
                    </line>
                    {/* Label text at end of connector */}
                    <Text
                        font="/fonts/NotoSansKR-Bold.ttf"
                        fontSize={1.65}
                        position={[radius * 2.8, radius * 1.5 + 0.45, 0]}
                        color={hovered ? '#ffffff' : color}
                        anchorX="left"
                        anchorY="middle"
                        outlineWidth={0.02}
                        outlineColor="#000000"
                    >
                        {label}
                    </Text>
                </group>
            )}

            {/* Small orbiting particles */}
            <OrbitingParticles radius={radius} color={color} count={20} />

            {/* Hover ring indicator */}
            {(hovered || active) && (
                <mesh rotation={[Math.PI / 2, 0, 0]}>
                    <ringGeometry args={[radius * 2, radius * 2.1, 64]} />
                    <meshBasicMaterial
                        color={color}
                        transparent
                        opacity={0.4}
                        side={THREE.DoubleSide}
                    />
                </mesh>
            )}
        </group>
    )
}

function OrbitingParticles({ radius, color, count }) {
    const ref = useRef()
    const positions = React.useMemo(() => {
        const pos = new Float32Array(count * 3)
        for (let i = 0; i < count; i++) {
            const angle = (i / count) * Math.PI * 2
            const r = radius * 1.3 + Math.random() * 0.5
            pos[i * 3] = Math.cos(angle) * r
            pos[i * 3 + 1] = (Math.random() - 0.5) * radius * 0.5
            pos[i * 3 + 2] = Math.sin(angle) * r
        }
        return pos
    }, [count, radius])

    useFrame((state, delta) => {
        if (ref.current) {
            ref.current.rotation.y += delta * 0.2
        }
    })

    return (
        <points ref={ref}>
            <bufferGeometry>
                <bufferAttribute
                    attach="attributes-position"
                    count={count}
                    array={positions}
                    itemSize={3}
                />
            </bufferGeometry>
            <pointsMaterial size={0.08} color={color} transparent opacity={0.8} sizeAttenuation />
        </points>
    )
}
