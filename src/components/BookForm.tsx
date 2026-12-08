import { useState, type FormEvent } from 'react'

type BookFormProps = {
  onAdd: (title: string, pageCount: number) => void
}

export function BookForm({ onAdd }: BookFormProps) {
  const [title, setTitle] = useState('')
  const [pages, setPages] = useState('')
  const [error, setError] = useState<string | null>(null)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmed = title.trim()
    const pageCount = Number(pages)

    if (!trimmed) {
      setError('タイトルを入力してください')
      return
    }
    if (!Number.isInteger(pageCount) || pageCount < 1 || pageCount > 20000) {
      setError('ページ数は 1 から 20000 の整数で入力してください')
      return
    }

    onAdd(trimmed, pageCount)
    setTitle('')
    setPages('')
    setError(null)
  }

  return (
    <form className="book-form" onSubmit={handleSubmit}>
      <label>
        タイトル
        <input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="読了した本の名前"
          maxLength={80}
          autoComplete="off"
        />
      </label>
      <label>
        ページ数
        <input
          value={pages}
          onChange={(event) => setPages(event.target.value)}
          inputMode="numeric"
          placeholder="320"
          autoComplete="off"
        />
      </label>
      {error ? <p className="form-error">{error}</p> : null}
      <button type="submit" className="primary">
        山に積む
      </button>
    </form>
  )
}
