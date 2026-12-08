import { colorFromTitle } from '../lib/colorFromTitle'
import type { Book } from '../types'

function seed(id: string, title: string, pageCount: number): Book {
  return {
    id,
    title,
    pageCount,
    color: colorFromTitle(title),
    createdAt: '2026-01-01T00:00:00.000Z',
  }
}

/** 厚みの差が分かるように、ページ数をばらした初期の山。 */
export const seedBooks: Book[] = [
  seed('seed-pocket', 'ポケット詩集', 48),
  seed('seed-prince', '星の王子さま', 136),
  seed('seed-kokoro', 'こころ', 244),
  seed('seed-forest', 'ノルウェイの森', 570),
  seed('seed-brothers', 'カラマーゾフの兄弟', 1200),
]
