import type { Book } from '../types'

export const STORAGE_KEY = 'book-stack-3d:v1'

function isBook(value: unknown): value is Book {
  if (typeof value !== 'object' || value === null) return false
  const book = value as Record<string, unknown>
  return (
    typeof book.id === 'string' &&
    book.id.length > 0 &&
    typeof book.title === 'string' &&
    book.title.trim().length > 0 &&
    typeof book.pageCount === 'number' &&
    Number.isFinite(book.pageCount) &&
    book.pageCount >= 1 &&
    typeof book.color === 'string' &&
    typeof book.createdAt === 'string'
  )
}

/** 保存がなければダミーの山を返す。空配列はリセット済みとして尊重する。 */
export function loadBooks(fallback: readonly Book[]): Book[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw === null) return [...fallback]
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return [...fallback]
    return parsed.filter(isBook)
  } catch {
    return [...fallback]
  }
}

export function saveBooks(books: readonly Book[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(books))
  } catch {
    // プライベートモードや容量不足でも、その場の山はメモリ上で動かす。
  }
}
