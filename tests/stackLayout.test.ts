import assert from 'node:assert/strict'
import { test } from 'node:test'
import { layoutBooks } from '../src/lib/stackLayout.ts'
import { thicknessFromPages } from '../src/lib/thickness.ts'
import type { Book } from '../src/types.ts'

function book(id: string, pageCount: number): Book {
  return {
    id,
    title: id,
    pageCount,
    color: '#3d5a4c',
    createdAt: '2026-01-01T00:00:00.000Z',
  }
}

test('同じ本は同じ位置に積まれる', () => {
  const books = [book('a', 136), book('b', 570), book('c', 48)]
  assert.deepEqual(layoutBooks(books), layoutBooks(books))
})

test('厚い本が列の高さを超えると右の列へ進む', () => {
  const books = [book('a', 20000), book('b', 20000), book('c', 20000)]
  const placed = layoutBooks(books)

  assert.deepEqual(
    placed.map((item) => item.column),
    [0, 0, 1],
  )
  assert.equal(placed[0]?.thickness, thicknessFromPages(20000))
  assert.equal(placed[0]?.position[1], placed[0]!.thickness / 2 + 0.012)
})

test('薄い本は一つの列に収まる', () => {
  const placed = layoutBooks([
    book('a', 48),
    book('b', 136),
    book('c', 244),
    book('d', 320),
    book('e', 570),
  ])

  assert.deepEqual(
    placed.map((item) => item.column),
    [0, 0, 0, 0, 0],
  )
})
