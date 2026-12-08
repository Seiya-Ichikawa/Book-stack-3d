import { useRef, useState, type ChangeEvent } from 'react'
import { BookForm } from './components/BookForm'
import { Scene } from './components/Scene'
import { StatsBar } from './components/StatsBar'
import { seedBooks } from './data/seedBooks'
import { colorFromTitle } from './lib/colorFromTitle'
import { loadBooks, parseBookList, saveBooks } from './lib/storage'
import type { Book } from './types'

const IMPORT_LIMIT_BYTES = 1_048_576

function createBook(title: string, pageCount: number): Book {
  return {
    id: crypto.randomUUID(),
    title,
    pageCount,
    color: colorFromTitle(title),
    createdAt: new Date().toISOString(),
  }
}

function downloadText(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

export default function App() {
  const [loaded] = useState(() => loadBooks(seedBooks))
  const [books, setBooks] = useState<Book[]>(loaded.books)
  const [locked, setLocked] = useState(loaded.status === 'corrupt')
  const [freshIds, setFreshIds] = useState<string[]>([])
  const [notice, setNotice] = useState<string | null>(() => {
    if (loaded.status === 'corrupt') {
      return loaded.raw === null
        ? '保存データを読めませんでした。捨てて空にしてから、新しい本を積んでください。'
        : '保存データを読めませんでした。元のデータはこのブラウザに残してあります。書き出すか、捨てて空にしてから新しい本を積んでください。'
    }
    if (loaded.dropped > 0) {
      return `形の違う記録を ${loaded.dropped} 件除いて読み込みました。`
    }
    return null
  })
  const [saveFailed, setSaveFailed] = useState(() => {
    if (loaded.status === 'corrupt') return false
    return !saveBooks(loaded.books)
  })
  const [corruptRaw, setCorruptRaw] = useState<string | null>(
    loaded.status === 'corrupt' ? loaded.raw : null,
  )
  const fileRef = useRef<HTMLInputElement>(null)

  const totalPages = books.reduce((sum, book) => sum + book.pageCount, 0)

  function commitBooks(next: Book[]) {
    setBooks(next)
    setSaveFailed(!saveBooks(next))
  }

  function handleAdd(title: string, pageCount: number) {
    if (locked) return
    const book = createBook(title, pageCount)
    commitBooks([...books, book])
    setFreshIds((current) => [...current, book.id])
  }

  function handleSettled(id: string) {
    setFreshIds((current) => current.filter((item) => item !== id))
  }

  function handleRemove(id: string) {
    if (locked) return
    commitBooks(books.filter((book) => book.id !== id))
    setFreshIds((current) => current.filter((item) => item !== id))
  }

  function handleReset() {
    if (locked || books.length === 0) return
    if (!window.confirm('積んだ本をすべて消しますか？')) return
    commitBooks([])
    setFreshIds([])
  }

  function handleExport() {
    if (locked) return
    downloadText('book-stack-3d.json', JSON.stringify(books), 'application/json')
  }

  function handleDownloadRaw() {
    if (corruptRaw === null) return
    downloadText('book-stack-3d-unreadable.txt', corruptRaw, 'text/plain')
  }

  function handleDiscard() {
    if (!locked) return
    if (!window.confirm('読めない保存データを捨てて、空の山にしますか？')) return
    setCorruptRaw(null)
    setNotice(null)
    setLocked(false)
    setFreshIds([])
    commitBooks([])
  }

  function handleImportPick() {
    fileRef.current?.click()
  }

  function handleImport(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    if (file.size > IMPORT_LIMIT_BYTES) {
      setNotice('ファイルが大きすぎます。1MB 以下の JSON を選んでください。')
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : ''
      const parsed = parseBookList(text)
      if (!parsed.ok) {
        setNotice('このファイルは本の一覧として読めませんでした。')
        return
      }
      if (parsed.books.length === 0 && parsed.dropped > 0) {
        setNotice('ファイルの中に、積める形の本がありませんでした。')
        return
      }
      const replacing = books.length > 0 || locked
      if (replacing && !window.confirm('読み込んだ本で、今の山を置き換えますか？')) return
      setFreshIds([])
      setCorruptRaw(null)
      setLocked(false)
      commitBooks(parsed.books)
      setNotice(
        parsed.dropped > 0
          ? `形の違う記録を ${parsed.dropped} 件除いて読み込みました。`
          : null,
      )
    }
    reader.onerror = () => {
      setNotice('ファイルを読めませんでした。')
    }
    reader.readAsText(file)
  }

  return (
    <div className="app">
      <Scene books={books} freshIds={freshIds} onSettled={handleSettled} />
      <aside className="panel">
        <header className="panel-header">
          <p className="eyebrow">読了の記録</p>
          <h1>読書の山</h1>
          <p className="lede">ページ数だけが厚みになる。読んだ分だけ、机の上に残る。</p>
          <p className="privacy">記録はこのブラウザの中だけに残り、サーバーへは送りません。</p>
        </header>
        {saveFailed ? (
          <p className="banner" role="alert">
            このブラウザに保存できませんでした。再読み込みすると今の操作が残らないことがあるので、書き出して退避できます。
          </p>
        ) : null}
        {notice ? (
          <p className="banner" role="alert">
            {notice}
          </p>
        ) : null}
        {locked ? (
          <div className="banner-actions">
            {corruptRaw !== null ? (
              <button type="button" className="ghost" onClick={handleDownloadRaw}>
                読めないデータを書き出す
              </button>
            ) : null}
            <button type="button" className="ghost" onClick={handleDiscard}>
              捨てて空にする
            </button>
          </div>
        ) : null}
        <StatsBar
          count={books.length}
          totalPages={totalPages}
          canReset={books.length > 0 && !locked}
          canExport={!locked}
          onReset={handleReset}
          onExport={handleExport}
          onImport={handleImportPick}
        />
        <BookForm onAdd={handleAdd} disabled={locked} />
        <section className="pile-list" aria-label="積んだ本">
          <h2>下から積んだ順</h2>
          {books.length === 0 ? (
            <p className="empty">
              {locked
                ? '読めない保存データがあるため、一覧は空のままです。'
                : 'まだ本がありません。最初の1冊を積んでください。'}
            </p>
          ) : (
            <ol>
              {books.map((book, index) => (
                <li key={book.id}>
                  <span className="swatch" style={{ background: book.color }} aria-hidden="true" />
                  <span className="pile-copy">
                    <span className="pile-title">
                      {index + 1}. {book.title}
                    </span>
                    <span className="pile-pages">
                      {book.pageCount.toLocaleString('ja-JP')} ページ
                    </span>
                  </span>
                  <button
                    type="button"
                    aria-label={`${book.title}を外す`}
                    onClick={() => handleRemove(book.id)}
                  >
                    外す
                  </button>
                </li>
              ))}
            </ol>
          )}
        </section>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          hidden
          tabIndex={-1}
          onChange={handleImport}
        />
      </aside>
    </div>
  )
}
