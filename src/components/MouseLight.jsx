import { useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { easing } from 'maath'

export default function MouseLight() {
    const light = useRef()
    const secondLight = useRef()
    const { viewport } = useThree()

    useFrame((state, delta) => {
        const x = (state.pointer.x * viewport.width) / 2
        const y = (state.pointer.y * viewport.height) / 2

        if (light.current) {
            easing.damp3(light.current.position, [x, y, 4], 0.15, delta)
        }
        if (secondLight.current) {
            easing.damp3(secondLight.current.position, [x * 0.8, y * 0.8, 6], 0.25, delta)
        }
    })

    return (
        <>
            <pointLight
                ref={light}
                distance={15}
                intensity={8}
                color="#ff5096"
                decay={2}
            />
            <pointLight
                ref={secondLight}
                distance={20}
                intensity={3}
                color="#d6ff70"
                decay={2}
            />
        </>
    )
}
