import type { Book, PlacedBook } from '../types.ts'
import { COVER_WIDTH, thicknessFromPages } from './thickness.ts'

/** この高さを超える次の本から、右に新しい列を始める。 */
export const COLUMN_MAX_HEIGHT = 6

/** 列の間隔。表紙幅に少し隙間を足す。 */
export const COLUMN_GAP = COVER_WIDTH + 0.45

const OFFSET_LIMIT = 0.06
const YAW_LIMIT = (6 * Math.PI) / 180
const TABLE_CLEARANCE = 0.012

function hashString(value: string): number {
  let hash = 2166136261
  for (let i = 0; i < value.length; i++) {
    hash ^= value.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

function signedUnit(hash: number, shift: number): number {
  const slice = (hash >>> shift) & 0xffff
  return (slice / 0xffff) * 2 - 1
}

/** ID から決まる小さなずれ。保存し直しても同じ山になる。 */
export function jitterFromId(id: string): { x: number; z: number; yaw: number } {
  const hash = hashString(id)
  return {
    x: signedUnit(hash, 0) * OFFSET_LIMIT,
    z: signedUnit(hash, 8) * OFFSET_LIMIT,
    yaw: signedUnit(hash, 16) * YAW_LIMIT,
  }
}

export function layoutBooks(books: readonly Book[]): PlacedBook[] {
  const placed: PlacedBook[] = []
  let column = 0
  let heightInColumn = 0

  for (const book of books) {
    const thickness = thicknessFromPages(book.pageCount)
    if (heightInColumn > 0 && heightInColumn + thickness > COLUMN_MAX_HEIGHT) {
      column += 1
      heightInColumn = 0
    }

    const jitter = jitterFromId(book.id)
    const y = heightInColumn + thickness / 2 + TABLE_CLEARANCE
    placed.push({
      book,
      thickness,
      position: [column * COLUMN_GAP + jitter.x, y, jitter.z],
      rotationY: jitter.yaw,
      column,
    })
    heightInColumn += thickness
  }

  return placed
}
