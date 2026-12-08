import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { CanvasTexture, RepeatWrapping, SRGBColorSpace, type Group } from 'three'
import { shiftColor } from '../lib/colorFromTitle'
import {
  COVER_HEIGHT,
  COVER_WIDTH,
  SPINE_TEXT_MIN_THICKNESS,
} from '../lib/thickness'
import type { PlacedBook } from '../types'

const DROP_HEIGHT = 1.8
const DROP_SECONDS = 0.62
const PAGE_COLOR = '#f4efe4'

function motionReduced(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

type BookMeshProps = {
  placed: PlacedBook
  fresh: boolean
  hovered: boolean
  onHover: (id: string | null) => void
  onSettled: (id: string) => void
}

function makeSpineTexture(
  title: string,
  color: string,
  thickness: number,
  showTitle: boolean,
): CanvasTexture {
  const longSide = 512
  const canvas = document.createElement('canvas')
  if (COVER_WIDTH >= thickness) {
    canvas.width = longSide
    canvas.height = Math.max(64, Math.round(longSide * (thickness / COVER_WIDTH)))
  } else {
    canvas.height = longSide
    canvas.width = Math.max(64, Math.round(longSide * (COVER_WIDTH / thickness)))
  }

  const ctx = canvas.getContext('2d')
  if (!ctx) {
    const texture = new CanvasTexture(canvas)
    texture.colorSpace = SRGBColorSpace
    return texture
  }

  ctx.fillStyle = shiftColor(color, -36)
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.fillStyle = 'rgba(255,255,255,0.14)'
  ctx.fillRect(0, 0, canvas.width, Math.max(4, canvas.height * 0.035))

  if (showTitle) {
    ctx.fillStyle = '#f7f2e8'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    const font = '"Yu Gothic", "Hiragino Sans", "Noto Sans JP", sans-serif'
    const vertical = thickness > COVER_WIDTH
    if (vertical) {
      const chars = Array.from(title.trim())
      const label = chars.length > 14 ? [...chars.slice(0, 13), '…'] : chars
      let fontSize = Math.floor((canvas.height * 0.84) / label.length)
      fontSize = Math.min(fontSize, Math.floor(canvas.width * 0.7))
      ctx.font = `600 ${fontSize}px ${font}`
      const lineHeight = fontSize * 1.08
      const block = lineHeight * label.length
      let y = canvas.height / 2 - block / 2 + lineHeight / 2
      for (const char of label) {
        ctx.fillText(char, canvas.width / 2, y)
        y += lineHeight
      }
    } else {
      const label = title.trim()
      let fontSize = Math.floor(canvas.height * 0.46)
      const fit = () => {
        ctx.font = `600 ${fontSize}px ${font}`
      }
      fit()
      while (ctx.measureText(label).width > canvas.width - 24 && fontSize > 16) {
        fontSize -= 2
        fit()
      }
      ctx.fillText(label, canvas.width / 2, canvas.height / 2, canvas.width - 20)
    }
  }

  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 8
  texture.needsUpdate = true
  return texture
}

function makePageTexture(thickness: number): CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 32
  canvas.height = 256
  const ctx = canvas.getContext('2d')
  if (ctx) {
    ctx.fillStyle = PAGE_COLOR
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    for (let y = 0; y < canvas.height; y += 3) {
      ctx.fillStyle = y % 6 === 0 ? '#e3d9c8' : '#fbf7f1'
      ctx.fillRect(0, y, canvas.width, 1)
    }
  }
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.wrapS = RepeatWrapping
  texture.wrapT = RepeatWrapping
  texture.repeat.set(1, Math.max(2, Math.round(thickness / 0.045)))
  texture.needsUpdate = true
  return texture
}

export function BookMesh({ placed, fresh, hovered, onHover, onSettled }: BookMeshProps) {
  const groupRef = useRef<Group>(null)
  const startedAt = useRef<number | null>(null)
  const settled = useRef(!fresh)
  const { book, thickness, position, rotationY } = placed
  const showTitle = thickness >= SPINE_TEXT_MIN_THICKNESS

  const spineTexture = useMemo(
    () => makeSpineTexture(book.title, book.color, thickness, showTitle),
    [book.title, book.color, thickness, showTitle],
  )
  const pageTexture = useMemo(() => makePageTexture(thickness), [thickness])

  useEffect(() => {
    return () => {
      spineTexture.dispose()
      pageTexture.dispose()
    }
  }, [spineTexture, pageTexture])

  useLayoutEffect(() => {
    const group = groupRef.current
    if (!group) return
    group.position.x = position[0]
    group.position.z = position[2]
    group.rotation.y = rotationY
    if (!fresh || settled.current || motionReduced()) {
      group.position.y = position[1]
    } else if (startedAt.current === null) {
      group.position.y = position[1] + DROP_HEIGHT
    }
  }, [fresh, position, rotationY])

  useFrame(({ clock }) => {
    const group = groupRef.current
    if (!group || !fresh || settled.current) return
    if (motionReduced()) {
      settled.current = true
      group.position.y = position[1]
      onSettled(book.id)
      return
    }

    if (startedAt.current === null) startedAt.current = clock.elapsedTime
    const t = Math.min(1, (clock.elapsedTime - startedAt.current) / DROP_SECONDS)
    const eased = 1 - (1 - t) ** 3
    group.position.y = position[1] + (1 - eased) * DROP_HEIGHT

    if (t >= 1) {
      settled.current = true
      group.position.y = position[1]
      onSettled(book.id)
    }
  })

  const coverEmissive = hovered ? '#3a2a1c' : '#000000'

  return (
    <group ref={groupRef}>
      <mesh
        castShadow
        receiveShadow
        onPointerOver={(event) => {
          event.stopPropagation()
          onHover(book.id)
        }}
        onPointerOut={(event) => {
          event.stopPropagation()
          onHover(null)
        }}
      >
        <boxGeometry args={[COVER_WIDTH, thickness, COVER_HEIGHT]} />
        <meshStandardMaterial
          attach="material-0"
          color={PAGE_COLOR}
          map={pageTexture}
          roughness={0.92}
        />
        <meshStandardMaterial
          attach="material-1"
          color={PAGE_COLOR}
          map={pageTexture}
          roughness={0.92}
        />
        <meshStandardMaterial
          attach="material-2"
          color={book.color}
          emissive={coverEmissive}
          emissiveIntensity={hovered ? 0.18 : 0}
          roughness={0.62}
          metalness={0.02}
        />
        <meshStandardMaterial
          attach="material-3"
          color={shiftColor(book.color, -20)}
          roughness={0.78}
        />
        <meshStandardMaterial attach="material-4" map={spineTexture} roughness={0.7} />
        <meshStandardMaterial
          attach="material-5"
          color={PAGE_COLOR}
          map={pageTexture}
          roughness={0.92}
        />
      </mesh>
    </group>
  )
}
