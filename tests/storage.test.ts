import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Book } from '../src/types.ts'
import {
  STORAGE_KEY,
  isBook,
  loadBooks,
  parseBookList,
  saveBooks,
} from '../src/lib/storage.ts'

function book(overrides: Partial<Book> = {}): Book {
  return {
    id: 'id-1',
    title: '星の王子さま',
    pageCount: 136,
    color: '#8c4a3a',
    createdAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  }
}

function installStorage(options?: { failSet?: boolean; failGet?: boolean }) {
  const data = new Map<string, string>()
  let writes = 0
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem(key: string) {
        if (options?.failGet) throw new Error('blocked')
        return data.has(key) ? (data.get(key) ?? null) : null
      },
      setItem(key: string, value: string) {
        if (options?.failSet) throw new Error('quota')
        writes += 1
        data.set(key, value)
      },
      removeItem(key: string) {
        data.delete(key)
      },
      clear() {
        data.clear()
      },
      key() {
        return null
      },
      get length() {
        return data.size
      },
    },
  })
  return {
    data,
    writes: () => writes,
  }
}

test('isBook はフォームと同じ境界だけを通す', () => {
  assert.equal(isBook(book()), true)
  assert.equal(isBook(book({ title: '  こころ  ' })), true)
  assert.equal(isBook(book({ title: '   ' })), false)
  assert.equal(isBook(book({ title: 'あ'.repeat(81) })), false)
  assert.equal(isBook(book({ pageCount: 1.5 })), false)
  assert.equal(isBook(book({ pageCount: 0 })), false)
  assert.equal(isBook(book({ pageCount: 20001 })), false)
  assert.equal(isBook(book({ pageCount: 20000 })), true)
  assert.equal(isBook(book({ color: 'red' })), false)
  assert.equal(isBook(book({ color: '#abc' })), false)
  assert.equal(isBook(book({ createdAt: '昨日' })), false)
  assert.equal(isBook(book({ id: '' })), false)
})

test('キーが無いときは種本を返し、保存はしない', () => {
  const storage = installStorage()
  const fallback = [book({ id: 'seed' })]
  const loaded = loadBooks(fallback)

  assert.equal(loaded.status, 'missing')
  assert.deepEqual(loaded.books, fallback)
  assert.notEqual(loaded.books, fallback)
  assert.equal(storage.writes(), 0)
})

test('空配列はリセット済みとして残す', () => {
  const storage = installStorage()
  storage.data.set(STORAGE_KEY, '[]')
  const loaded = loadBooks([book()])

  assert.equal(loaded.status, 'saved')
  assert.deepEqual(loaded.books, [])
  assert.equal(loaded.dropped, 0)
})

test('壊れた JSON は上書きせず元の文字列を返す', () => {
  const storage = installStorage()
  storage.data.set(STORAGE_KEY, '{not json')
  const loaded = loadBooks([book()])

  assert.equal(loaded.status, 'corrupt')
  assert.deepEqual(loaded.books, [])
  assert.equal(loaded.raw, '{not json')
  assert.equal(storage.writes(), 0)
  assert.equal(storage.data.get(STORAGE_KEY), '{not json')
})

test('配列でない JSON も壊れた値として残す', () => {
  const storage = installStorage()
  storage.data.set(STORAGE_KEY, '{"title":"こころ"}')
  const loaded = loadBooks([book()])

  assert.equal(loaded.status, 'corrupt')
  assert.equal(loaded.raw, '{"title":"こころ"}')
  assert.equal(storage.writes(), 0)
})

test('読み出しそのものが失敗したときは raw を null にする', () => {
  installStorage({ failGet: true })
  const loaded = loadBooks([book()])

  assert.equal(loaded.status, 'corrupt')
  assert.equal(loaded.raw, null)
})

test('不正な要素と重複 id を除き、タイトルの空白を削る', () => {
  const raw = JSON.stringify([
    book({ id: 'keep', title: '  こころ  ' }),
    book({ id: 'keep', title: '重複' }),
    book({ id: 'bad', pageCount: 1.2 }),
    { title: '形が違う' },
  ])
  const parsed = parseBookList(raw)

  assert.equal(parsed.ok, true)
  if (!parsed.ok) return
  assert.equal(parsed.dropped, 3)
  assert.deepEqual(
    parsed.books.map((item) => item.title),
    ['こころ'],
  )
})

test('saveBooks は書けないとき false を返し、元の値を残す', () => {
  const storage = installStorage({ failSet: true })
  storage.data.set(STORAGE_KEY, '[]')

  assert.equal(saveBooks([book()]), false)
  assert.equal(storage.data.get(STORAGE_KEY), '[]')
})

test('保存した配列は読み戻せる', () => {
  installStorage()
  const books = [book(), book({ id: 'id-2', title: 'こころ', pageCount: 244 })]
  assert.equal(saveBooks(books), true)
  const loaded = loadBooks([])

  assert.equal(loaded.status, 'saved')
  assert.deepEqual(loaded.books, books)
})
