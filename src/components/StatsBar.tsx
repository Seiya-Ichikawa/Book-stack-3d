type StatsBarProps = {
  count: number
  totalPages: number
  canReset: boolean
  onReset: () => void
}

export function StatsBar({ count, totalPages, canReset, onReset }: StatsBarProps) {
  return (
    <div className="stats">
      <p>
        <strong>{count}</strong>
        <span>冊</span>
        <strong>{totalPages.toLocaleString('ja-JP')}</strong>
        <span>ページ</span>
      </p>
      <button type="button" className="ghost" onClick={onReset} disabled={!canReset}>
        この山を空にする
      </button>
    </div>
  )
}
