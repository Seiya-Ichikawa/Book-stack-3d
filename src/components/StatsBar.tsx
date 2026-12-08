type StatsBarProps = {
  count: number
  totalPages: number
  canReset: boolean
  canExport: boolean
  onReset: () => void
  onExport: () => void
  onImport: () => void
}

export function StatsBar({
  count,
  totalPages,
  canReset,
  canExport,
  onReset,
  onExport,
  onImport,
}: StatsBarProps) {
  return (
    <>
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
      <div className="backup">
        <button type="button" className="ghost" onClick={onExport} disabled={!canExport}>
          書き出す
        </button>
        <button type="button" className="ghost" onClick={onImport}>
          読み込む
        </button>
      </div>
    </>
  )
}
