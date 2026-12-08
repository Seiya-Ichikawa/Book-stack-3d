import { useEffect, useState } from 'react'
import { BookForm } from './components/BookForm'
import { Scene } from './components/Scene'
import { StatsBar } from './components/StatsBar'
import { seedBooks } from './data/seedBooks'
import { colorFromTitle } from './lib/colorFromTitle'
import { loadBooks, saveBooks } from './lib/storage'
import type { Book } from './types'

function createBook(title: string, pageCount: number): Book {
  return {
    id: crypto.randomUUID(),
    title,
    pageCount,
    color: colorFromTitle(title),
    createdAt: new Date().toISOString(),
  }
}

export default function App() {
  const [books, setBooks] = useState<Book[]>(() => loadBooks(seedBooks))
  const [freshIds, setFreshIds] = useState<string[]>([])

  useEffect(() => {
    saveBooks(books)
  }, [books])

  const totalPages = books.reduce((sum, book) => sum + book.pageCount, 0)

  function handleAdd(title: string, pageCount: number) {
    const book = createBook(title, pageCount)
    setBooks((current) => [...current, book])
    setFreshIds((current) => [...current, book.id])
  }

  function handleSettled(id: string) {
    setFreshIds((current) => current.filter((item) => item !== id))
  }

  function handleRemove(id: string) {
    setBooks((current) => current.filter((book) => book.id !== id))
    setFreshIds((current) => current.filter((item) => item !== id))
  }

  function handleReset() {
    if (books.length === 0) return
    if (!window.confirm('積んだ本をすべて消しますか？')) return
    setBooks([])
    setFreshIds([])
  }

  return (
    <div className="app">
      <Scene books={books} freshIds={freshIds} onSettled={handleSettled} />
      <aside className="panel">
        <header className="panel-header">
          <p className="eyebrow">読了の記録</p>
          <h1>読書の山</h1>
          <p className="lede">ページ数だけが厚みになる。読んだ分だけ、机の上に残る。</p>
        </header>
        <StatsBar
          count={books.length}
          totalPages={totalPages}
          canReset={books.length > 0}
          onReset={handleReset}
        />
        <BookForm onAdd={handleAdd} />
        <section className="pile-list" aria-label="積んだ本">
          <h2>下から積んだ順</h2>
          {books.length === 0 ? (
            <p className="empty">まだ本がありません。最初の1冊を積んでください。</p>
          ) : (
            <ol>
              {books.map((book, index) => (
                <li key={book.id}>
                  <span className="swatch" style={{ background: book.color }} />
                  <span className="pile-copy">
                    <span className="pile-title">
                      {index + 1}. {book.title}
                    </span>
                    <span className="pile-pages">
                      {book.pageCount.toLocaleString('ja-JP')} ページ
                    </span>
                  </span>
                  <button type="button" onClick={() => handleRemove(book.id)}>
                    外す
                  </button>
                </li>
              ))}
            </ol>
          )}
        </section>
      </aside>
    </div>
  )
}
