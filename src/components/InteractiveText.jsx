import { useRef, useState } from 'react'
import { Text } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { easing } from 'maath'
import * as THREE from 'three'

export default function InteractiveText({
    children,
    fontSize = 1,
    color = '#ffffff',
    glowColor = '#00ffff',
    distortionStrength = 0.3,
    ...props
}) {
    const ref = useRef()
    const [hovered, setHovered] = useState(false)
    const { viewport } = useThree()
    const originalPos = useRef(new THREE.Vector3())
    const initialized = useRef(false)

    useFrame((state, delta) => {
        if (!ref.current) return

        // Store original position on first frame
        if (!initialized.current && props.position) {
            originalPos.current.set(...(Array.isArray(props.position) ? props.position : [0, 0, 0]))
            initialized.current = true
        }

        // Mouse proximity distortion
        const mouseX = (state.pointer.x * viewport.width) / 2
        const mouseY = (state.pointer.y * viewport.height) / 2

        // Get world position of text
        const worldPos = new THREE.Vector3()
        ref.current.getWorldPosition(worldPos)

        // Distance from mouse to text in screen-ish space
        const dx = mouseX - worldPos.x
        const dy = mouseY - worldPos.y
        const dist = Math.sqrt(dx * dx + dy * dy)

        // Repulsion: text moves away from mouse when close
        const maxDist = 3
        if (dist < maxDist && dist > 0.01) {
            const force = (1 - dist / maxDist) * distortionStrength
            const offsetX = -(dx / dist) * force
            const offsetY = -(dy / dist) * force

            ref.current.position.x = originalPos.current.x + offsetX
            ref.current.position.y = originalPos.current.y + offsetY
        } else {
            // Smoothly return to original position
            easing.damp(ref.current.position, 'x', originalPos.current.x, 0.1, delta)
            easing.damp(ref.current.position, 'y', originalPos.current.y, 0.1, delta)
        }

        // Hover scale
        const targetScale = hovered ? 1.08 : 1
        easing.damp3(ref.current.scale, targetScale, 0.15, delta)

        // Hover color
        easing.dampC(
            ref.current.material.color,
            hovered ? glowColor : color,
            0.2,
            delta
        )
    })

    return (
        <Text
            ref={ref}
            font="/fonts/NotoSansKR-Bold.ttf"
            fontSize={fontSize}
            color={color}
            anchorX="center"
            anchorY="middle"
            maxWidth={10}
            onPointerOver={() => setHovered(true)}
            onPointerOut={() => setHovered(false)}
            {...props}
        >
            {children}
        </Text>
    )
}
