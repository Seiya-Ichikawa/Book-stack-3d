export type Book = {
  id: string
  title: string
  pageCount: number
  color: string
  createdAt: string
}

export type PlacedBook = {
  book: Book
  thickness: number
  position: [number, number, number]
  rotationY: number
  column: number
}
