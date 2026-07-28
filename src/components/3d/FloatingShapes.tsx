'use client'

import React, { useRef, useMemo } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'

interface FloatingShapesProps {
  className?: string
}

interface ShapeConfig {
  type: 'torus' | 'icosahedron' | 'octahedron' | 'box'
  position: [number, number, number]
  scale: number
  speed: number
  offset: number
  color: string
  wireframe: boolean
}

const SHAPES: ShapeConfig[] = [
  { type: 'torus', position: [-5, -2, -5], scale: 0.8, speed: 0.8, offset: 0, color: '#a855f7', wireframe: false },
  { type: 'icosahedron', position: [4, 1, -4], scale: 0.6, speed: 1.1, offset: 1.5, color: '#ec4899', wireframe: true },
  { type: 'octahedron', position: [-3, 3, -6], scale: 0.7, speed: 0.6, offset: 3, color: '#6366f1', wireframe: false },
  { type: 'box', position: [5, -1, -5], scale: 0.9, speed: 0.9, offset: 0.8, color: '#06b6d4', wireframe: true },
  { type: 'torus', position: [0, -3, -7], scale: 0.5, speed: 1.3, offset: 2.2, color: '#d946ef', wireframe: false },
  { type: 'icosahedron', position: [-4, -1, -6], scale: 0.4, speed: 0.7, offset: 4, color: '#8b5cf6', wireframe: true },
  { type: 'box', position: [3, 2, -7], scale: 0.5, speed: 1.0, offset: 1, color: '#f472b6', wireframe: false },
  { type: 'octahedron', position: [-2, -2, -8], scale: 0.6, speed: 1.2, offset: 2.5, color: '#818cf8', wireframe: true },
]

function Shape({ config }: { config: ShapeConfig }) {
  const meshRef = useRef<THREE.Mesh>(null)

  const geometry = useMemo(() => {
    switch (config.type) {
      case 'torus':
        return new THREE.TorusGeometry(0.8, 0.3, 16, 32)
      case 'icosahedron':
        return new THREE.IcosahedronGeometry(0.7, 0)
      case 'octahedron':
        return new THREE.OctahedronGeometry(0.7)
      case 'box':
        return new THREE.BoxGeometry(0.9, 0.9, 0.9)
    }
  }, [config.type])

  useFrame((state) => {
    if (meshRef.current) {
      const t = state.clock.elapsedTime * config.speed + config.offset
      meshRef.current.position.y = config.position[1] + Math.sin(t) * 0.5
      meshRef.current.rotation.x += 0.005 * config.speed
      meshRef.current.rotation.y += 0.01 * config.speed
    }
  })

  const color = new THREE.Color(config.color)

  return (
    <mesh ref={meshRef} geometry={geometry} position={config.position} scale={config.scale}>
      {config.wireframe ? (
        <meshStandardMaterial color={color} wireframe transparent opacity={0.6} />
      ) : (
        <meshPhysicalMaterial
          color={color}
          transparent
          opacity={0.35}
          roughness={0.1}
          metalness={0}
          clearcoat={0.5}
          clearcoatRoughness={0.3}
          side={THREE.DoubleSide}
        />
      )}
    </mesh>
  )
}

function ShapesScene() {
  return (
    <>
      <ambientLight intensity={0.4} />
      <pointLight position={[0, 5, 5]} intensity={0.8} color="#a855f7" />
      <pointLight position={[-5, -3, 0]} intensity={0.5} color="#6366f1" />
      {SHAPES.map((config, i) => (
        <Shape key={i} config={config} />
      ))}
    </>
  )
}

export function FloatingShapes({ className }: FloatingShapesProps) {
  return (
    <div className={className} style={{ width: '100%', height: '100%', position: 'relative' }}>
      <Canvas camera={{ position: [0, 0, 8], fov: 50, far: 20 }}>
        <ShapesScene />
      </Canvas>
    </div>
  )
}
