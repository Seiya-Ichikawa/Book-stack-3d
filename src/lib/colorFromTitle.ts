const PALETTE = [
  '#8c4a3a',
  '#3d5a4c',
  '#3e4c6b',
  '#6b4536',
  '#5c4d6e',
  '#8a6232',
  '#2f5550',
  '#6e3b48',
  '#4a5364',
  '#7a5436',
  '#3f5e6b',
  '#6d5344',
]

export function colorFromTitle(title: string): string {
  let hash = 0
  for (let i = 0; i < title.length; i++) {
    hash = (hash * 31 + title.charCodeAt(i)) >>> 0
  }
  return PALETTE[hash % PALETTE.length]
}

export function shiftColor(hex: string, amount: number): string {
  const n = hex.replace('#', '')
  const clamp = (value: number) => Math.max(0, Math.min(255, value))
  const channels = [0, 2, 4].map((start) =>
    clamp(Number.parseInt(n.slice(start, start + 2), 16) + amount),
  )
  return `#${channels.map((channel) => channel.toString(16).padStart(2, '0')).join('')}`
}
