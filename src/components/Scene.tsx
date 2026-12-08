import { useMemo, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { ContactShadows, OrbitControls } from '@react-three/drei'
import { BookMesh } from './BookMesh'
import { layoutBooks } from '../lib/stackLayout'
import type { Book } from '../types'

type SceneProps = {
  books: readonly Book[]
  freshIds: readonly string[]
  onSettled: (id: string) => void
}

function supportsWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas')
    return Boolean(canvas.getContext('webgl2') ?? canvas.getContext('webgl'))
  } catch {
    return false
  }
}

export function Scene({ books, freshIds, onSettled }: SceneProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const [webglOk, setWebglOk] = useState(supportsWebGL)
  const placed = useMemo(() => layoutBooks(books), [books])
  const hovered = placed.find((item) => item.book.id === hoveredId)?.book ?? null
  const fresh = useMemo(() => new Set(freshIds), [freshIds])

  if (!webglOk) {
    return (
      <p className="webgl-fallback" role="status">
        3D表示は使えないブラウザです。積んだ本は一覧で確認できます。
      </p>
    )
  }

  return (
    <>
      <Canvas
        onCreated={({ gl }) => {
          gl.domElement.addEventListener('webglcontextlost', (event) => {
            event.preventDefault()
            setWebglOk(false)
          })
        }}
        camera={{ position: [6.4, 8.2, 10.6], fov: 38 }}
        dpr={[1, 2]}
        shadows
        gl={{ antialias: true }}
      >
        <color attach="background" args={['#efe6d8']} />
        <hemisphereLight args={['#fff6ea', '#c2ad90', 0.55]} />
        <ambientLight intensity={0.28} />
        <directionalLight
          position={[6, 9, 5]}
          intensity={1.35}
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
          shadow-camera-near={1}
          shadow-camera-far={24}
          shadow-camera-left={-8}
          shadow-camera-right={8}
          shadow-camera-top={8}
          shadow-camera-bottom={-8}
          shadow-bias={-0.0004}
        />
        {placed.map((item) => (
          <BookMesh
            key={item.book.id}
            placed={item}
            fresh={fresh.has(item.book.id)}
            hovered={item.book.id === hoveredId}
            onHover={setHoveredId}
            onSettled={onSettled}
          />
        ))}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[1.2, 0, 0]} receiveShadow>
          <planeGeometry args={[24, 16]} />
          <meshStandardMaterial color="#c6a67d" roughness={0.9} />
        </mesh>
        <ContactShadows
          position={[1.2, 0.004, 0]}
          opacity={0.38}
          scale={16}
          blur={2.2}
          far={5}
          color="#4a3b2a"
        />
        <OrbitControls
          makeDefault
          enableDamping
          target={[0.85, 2.5, 0]}
          maxPolarAngle={Math.PI / 2.08}
          minPolarAngle={0.28}
          minDistance={3.2}
          maxDistance={18}
        />
      </Canvas>
      {hovered ? (
        <div className="hover-chip">
          <strong>{hovered.title}</strong>
          <span>{hovered.pageCount.toLocaleString('ja-JP')} ページ</span>
        </div>
      ) : (
        <p className="hint">ドラッグで回す · スクロールで近づく</p>
      )}
    </>
  )
}
