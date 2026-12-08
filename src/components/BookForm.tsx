import { useState, type FormEvent } from 'react'

type BookFormProps = {
  onAdd: (title: string, pageCount: number) => void
  disabled?: boolean
}

type FormError = {
  field: 'title' | 'pages'
  message: string
}

export function BookForm({ onAdd, disabled = false }: BookFormProps) {
  const [title, setTitle] = useState('')
  const [pages, setPages] = useState('')
  const [error, setError] = useState<FormError | null>(null)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (disabled) return
    const trimmed = title.trim()
    const pageCount = Number(pages)

    if (!trimmed) {
      setError({ field: 'title', message: 'タイトルを入力してください' })
      return
    }
    if (!Number.isInteger(pageCount) || pageCount < 1 || pageCount > 20000) {
      setError({ field: 'pages', message: 'ページ数は 1 から 20000 の整数で入力してください' })
      return
    }

    onAdd(trimmed, pageCount)
    setTitle('')
    setPages('')
    setError(null)
  }

  return (
    <form className="book-form" onSubmit={handleSubmit}>
      <label htmlFor="book-title">
        タイトル
        <input
          id="book-title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="読了した本の名前"
          maxLength={80}
          autoComplete="off"
          disabled={disabled}
          aria-invalid={error?.field === 'title'}
          aria-describedby={error?.field === 'title' ? 'book-form-error' : undefined}
        />
      </label>
      <label htmlFor="book-pages">
        ページ数
        <input
          id="book-pages"
          value={pages}
          onChange={(event) => setPages(event.target.value)}
          inputMode="numeric"
          placeholder="320"
          autoComplete="off"
          disabled={disabled}
          aria-invalid={error?.field === 'pages'}
          aria-describedby={error?.field === 'pages' ? 'book-form-error' : undefined}
        />
      </label>
      {error ? (
        <p id="book-form-error" className="form-error" role="alert">
          {error.message}
        </p>
      ) : null}
      <button type="submit" className="primary" disabled={disabled}>
        山に積む
      </button>
    </form>
  )
}
