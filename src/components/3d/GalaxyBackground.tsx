'use client'

import React, { useRef, useMemo } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'

interface GalaxyBackgroundProps {
  className?: string
}

function GalaxyContent() {
  const pointsRef = useRef<THREE.Points>(null)

  const { positions, colors } = useMemo(() => {
    const count = 5000
    const pos = new Float32Array(count * 3)
    const col = new Float32Array(count * 3)

    const purple = new THREE.Color(0.6, 0.1, 0.9)
    const blue = new THREE.Color(0.2, 0.4, 1.0)
    const pink = new THREE.Color(1.0, 0.3, 0.7)

    for (let i = 0; i < count; i++) {
      const radius = Math.pow(Math.random(), 0.6) * 7
      const angle = Math.random() * Math.PI * 2
      const spiralAngle = angle + radius * 1.2
      const scatter = (Math.random() - 0.5) * 0.4

      const i3 = i * 3
      pos[i3] = Math.cos(spiralAngle + scatter) * radius
      pos[i3 + 1] = (Math.random() - 0.5) * 1.8 * (1 - (radius / 7) * 0.5)
      pos[i3 + 2] = Math.sin(spiralAngle + scatter) * radius

      const t = radius / 7
      const mixed = t < 0.5
        ? purple.clone().lerp(blue, t * 2)
        : blue.clone().lerp(pink, (t - 0.5) * 2)
      col[i3] = mixed.r
      col[i3 + 1] = mixed.g
      col[i3 + 2] = mixed.b
    }

    return { positions: pos, colors: col }
  }, [])

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    return geo
  }, [positions, colors])

  useFrame((state, delta) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y += delta * 0.1
      pointsRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.1) * 0.05
    }
  })

  return (
    <points ref={pointsRef} geometry={geometry}>
      <pointsMaterial
        size={0.06}
        sizeAttenuation
        vertexColors
        transparent
        opacity={0.85}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  )
}

export function GalaxyBackground({ className }: GalaxyBackgroundProps) {
  return (
    <div className={className} style={{ width: '100%', height: '100%', position: 'relative' }}>
      <Canvas camera={{ position: [0, 0, 14], fov: 60, far: 30 }}>
        <GalaxyContent />
      </Canvas>
    </div>
  )
}
