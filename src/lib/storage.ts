import type { Book } from '../types.ts'

export const STORAGE_KEY = 'book-stack-3d:v1'

const HEX_COLOR = /^#[0-9a-fA-F]{6}$/
const MAX_TITLE_LENGTH = 80
const MAX_PAGE_COUNT = 20000

export type LoadStatus = 'missing' | 'saved' | 'corrupt'

export type LoadResult = {
  status: LoadStatus
  books: Book[]
  dropped: number
  /** 壊れた保存値の元文字列。キーが無い、または読み出し自体が失敗したときは null。 */
  raw: string | null
}

export function isBook(value: unknown): value is Book {
  if (typeof value !== 'object' || value === null) return false
  const book = value as Record<string, unknown>
  return (
    typeof book.id === 'string' &&
    book.id.length > 0 &&
    typeof book.title === 'string' &&
    book.title.trim().length > 0 &&
    book.title.trim().length <= MAX_TITLE_LENGTH &&
    typeof book.pageCount === 'number' &&
    Number.isInteger(book.pageCount) &&
    book.pageCount >= 1 &&
    book.pageCount <= MAX_PAGE_COUNT &&
    typeof book.color === 'string' &&
    HEX_COLOR.test(book.color) &&
    typeof book.createdAt === 'string' &&
    Number.isFinite(Date.parse(book.createdAt))
  )
}

function normalizeBooks(values: readonly unknown[]): { books: Book[]; dropped: number } {
  const books: Book[] = []
  const seen = new Set<string>()
  let dropped = 0

  for (const value of values) {
    if (!isBook(value) || seen.has(value.id)) {
      dropped += 1
      continue
    }
    seen.add(value.id)
    books.push({ ...value, title: value.title.trim() })
  }

  return { books, dropped }
}

/** 書き出しと同じ JSON 配列だけを受け付ける。 */
export function parseBookList(
  raw: string,
): { ok: true; books: Book[]; dropped: number } | { ok: false } {
  try {
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return { ok: false }
    const normalized = normalizeBooks(parsed)
    return { ok: true, ...normalized }
  } catch {
    return { ok: false }
  }
}

/**
 * キーが無ければ種本を返す。空配列はリセット済みとして尊重する。
 * 配列でない、または JSON として読めない値は上書きせず raw を返す。
 */
export function loadBooks(fallback: readonly Book[]): LoadResult {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw === null) {
      return { status: 'missing', books: [...fallback], dropped: 0, raw: null }
    }
    const parsed = parseBookList(raw)
    if (!parsed.ok) {
      return { status: 'corrupt', books: [], dropped: 0, raw }
    }
    return { status: 'saved', books: parsed.books, dropped: parsed.dropped, raw: null }
  } catch {
    return { status: 'corrupt', books: [], dropped: 0, raw: null }
  }
}

/** 書けたときだけ true。プライベートモードや容量不足では false。 */
export function saveBooks(books: readonly Book[]): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(books))
    return true
  } catch {
    return false
  }
}
