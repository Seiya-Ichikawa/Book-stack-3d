/** 表紙の幅（X）。見た目用のワールド単位。 */
export const COVER_WIDTH = 1.4

/** 表紙の奥行き（Z）。平積みなので高さ方向ではなく前後の長さ。 */
export const COVER_HEIGHT = 2

/** 1ページあたりの厚み。200ページと800ページの差が見え、10冊前後が机に収まる係数。 */
export const THICKNESS_PER_PAGE = 0.0022

export const MIN_THICKNESS = 0.08
export const MAX_THICKNESS = 2.4

/** これより薄い背表紙には文字を載せない。 */
export const SPINE_TEXT_MIN_THICKNESS = 0.25

export function thicknessFromPages(pageCount: number): number {
  const raw = pageCount * THICKNESS_PER_PAGE
  return Math.min(MAX_THICKNESS, Math.max(MIN_THICKNESS, raw))
}
