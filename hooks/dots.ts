/**
 * The terminal's finest dots: each cell is two across and four down, which makes them all but square, so that a drawing
 * keeps the proportions it has in the desktop app. Every pattern of eight dots has a character of its own, by its bits:
 * the first row from the left, then the second and so on.
 */
const PATTERNS = [..." 𜺨𜺫🮂𜴀▘𜴁𜴂𜴃𜴄▝𜴅𜴆𜴇𜴈▀𜴉𜴊𜴋𜴌🯦𜴍𜴎𜴏𜴐𜴑𜴒𜴓𜴔𜴕𜴖𜴗𜴘𜴙𜴚𜴛𜴜𜴝𜴞𜴟🯧𜴠𜴡𜴢𜴣𜴤𜴥𜴦𜴧𜴨𜴩𜴪𜴫𜴬𜴭𜴮𜴯𜴰𜴱𜴲𜴳𜴴𜴵🮅𜺣𜴶𜴷𜴸𜴹𜴺𜴻𜴼𜴽𜴾𜴿𜵀𜵁𜵂𜵃𜵄▖𜵅𜵆𜵇𜵈▌𜵉𜵊𜵋𜵌▞𜵍𜵎𜵏𜵐▛𜵑𜵒𜵓𜵔𜵕𜵖𜵗𜵘𜵙𜵚𜵛𜵜𜵝𜵞𜵟𜵠𜵡𜵢𜵣𜵤𜵥𜵦𜵧𜵨𜵩𜵪𜵫𜵬𜵭𜵮𜵯𜵰𜺠𜵱𜵲𜵳𜵴𜵵𜵶𜵷𜵸𜵹𜵺𜵻𜵼𜵽𜵾𜵿𜶀𜶁𜶂𜶃𜶄𜶅𜶆𜶇𜶈𜶉𜶊𜶋𜶌𜶍𜶎𜶏▗𜶐𜶑𜶒𜶓▚𜶔𜶕𜶖𜶗▐𜶘𜶙𜶚𜶛▜𜶜𜶝𜶞𜶟𜶠𜶡𜶢𜶣𜶤𜶥𜶦𜶧𜶨𜶩𜶪𜶫▂𜶬𜶭𜶮𜶯𜶰𜶱𜶲𜶳𜶴𜶵𜶶🮗𜶸𜶹𜶺𜶻𜶼𜶽𜶾𜶿𜷀𜷁𜷂𜷃𜷄𜷅𜷆𜷇𜷈𜷉𜷊𜷋𜷌𜷍𜷎𜷏𜷐𜷑𜷒𜷓𜷔𜷕𜷖𜷗𜷘𜷙𜷚▄𜷛𜷜𜷝𜷞▙𜷟𜷠𜷡𜷢▟𜷣▆𜷤𜷥█"]
export const [ACROSS, DOWN] = [2, 4] as const

/** Every color there is, by the letter it has in the drawings. */
export const PALETTE = {
  o: '#d97757', // Clawd himself
  d: '#b9603f', // his arm in front of him
  k: '#161412', // eyes
  K: '#3b3c47', // coal
  w: '#f4f1ea', // white
  W: '#d3dbd8', // snow in the shade
  r: '#d63a45', // red
  R: '#a82833',
  g: '#2f9463', // fir
  G: '#1f6e4a',
  l: '#7ccf8a', // spring green
  y: '#f4bd44', // gold
  Y: '#c98f28',
  b: '#5fa3ee', // blue
  B: '#3565b0',
  p: '#f093b8', // pink
  P: '#d9608f',
  v: '#a78bea', // violet
  t: '#8fa39a', // the computer's case
  T: '#5f726a',
  s: '#1f2b33', // its screen
  n: '#8a5a34', // bark, chocolate
  N: '#6b4326',
  c: '#c98a4b', // gingerbread, wicker
  m: '#8fdcc3', // mint
  e: '#8a8a8a',
} as const
export type Ink = keyof typeof PALETTE
/** Rows of letters, one for each dot, with a dot or a blank where there is nothing. */
export type Sprite = readonly string[]
/** A character of the font's own in one cell. With a `back`, that fills the cell behind it. */
type Mark = { char: string; ink: Ink; back?: Ink }
export type Run = [text: string, color: string | undefined, background: string | undefined]
export type Canvas = {
  readonly columns: number
  readonly rows: number
  /** The color of each dot, by its place in `COLORS`: 0 where there is nothing. */
  readonly dots: Uint8Array
  readonly marks: Map<number, Mark>
  /** The cells that anything was drawn in. Most of a picture is empty, and the rest of the work passes that by. */
  readonly used: Uint8Array
}
const INKS = Object.keys(PALETTE) as Ink[]
const COLORS: readonly (string | undefined)[] = [undefined, ...Object.values(PALETTE)]
const CODES = Object.fromEntries(INKS.map((ink, i) => [ink, i + 1])) as Readonly<Record<Ink, number>>

export const canvasOf = (columns: number, rows: number): Canvas => ({ columns, rows, dots: new Uint8Array(columns * ACROSS * rows * DOWN), marks: new Map(), used: new Uint8Array(columns * rows) })
/** One dot, at whole numbers within the canvas. */
const dot = ({ columns, dots, used }: Canvas, x: number, y: number, code: number): void => {
  dots[y * columns * ACROSS + x] = code
  used[(y >> 2) * columns + (x >> 1)] = 1
}
export const plot = (canvas: Canvas, x: number, y: number, ink: Ink): void => {
  if (x >= 0 && y >= 0 && x < canvas.columns * ACROSS && y < canvas.rows * DOWN) dot(canvas, Math.floor(x), Math.floor(y), CODES[ink])
}
export const box = (canvas: Canvas, x: number, y: number, width: number, height: number, ink: Ink): void => {
  for (let i = 0; i < width; i++) for (let j = 0; j < height; j++) plot(canvas, x + i, y + j, ink)
}
/** Leaves nothing in one cell. */
export const clear = ({ columns, dots, marks, used }: Canvas, column: number, row: number): void => {
  const cell = row * columns + column
  if (used[cell] === 0) return
  used[cell] = 0
  marks.delete(cell)
  for (let i = 0; i < DOWN; i++) dots.fill(0, (row * DOWN + i) * columns * ACROSS + column * ACROSS, (row * DOWN + i) * columns * ACROSS + (column + 1) * ACROSS)
}
/** Draws a sprite with its top left corner at a dot. `inks` has other colors for some of its letters. */
export const stamp = (canvas: Canvas, sprite: Sprite, x: number, y: number, inks: Partial<Record<Ink, Ink>> = {}, isFlipped = false): void => {
  sprite.forEach((row, j) => {
    for (let i = 0; i < row.length; i++) {
      const ink = row[isFlipped ? row.length - 1 - i : i] as Ink | '.' | ' '
      if (ink !== '.' && ink !== ' ') plot(canvas, x + i, y + j, inks[ink] ?? ink)
    }
  })
}
export const mark = ({ columns, rows, marks, used }: Canvas, column: number, row: number, is: Mark): void => {
  if (column < 0 || row < 0 || column >= columns || row >= rows) return
  marks.set(row * columns + column, is)
  used[row * columns + column] = 1
}
/** Words on a strip of paper, as far as the canvas goes. */
export const write = (canvas: Canvas, column: number, row: number, words: string, ink: Ink, back?: Ink): void =>
  [...words].forEach((char, i) => mark(canvas, column + i, row, { char, ink, ...(back !== undefined && { back }) }))

/** Whether a cell has no dots. */
const isBare = ({ columns, dots }: Canvas, cell: number): boolean => {
  const across = columns * ACROSS
  const from = Math.floor(cell / columns) * DOWN * across + (cell % columns) * ACROSS
  for (let i = 0; i < 8; i++) if (dots[from + (i >> 1) * across + (i & 1)] !== 0) return false

  return true
}
/** Puts another picture of the same size behind this one: a cell of it is only seen where this one has nothing at all. */
export const under = (canvas: Canvas, other: Canvas): void => {
  const { columns, dots, marks, used } = canvas
  const across = columns * ACROSS
  for (let cell = 0; cell < used.length; cell++) {
    if (other.used[cell] === 0 || (used[cell] !== 0 && (marks.has(cell) || !isBare(canvas, cell)))) continue
    used[cell] = 1
    const its = other.marks.get(cell)
    if (its !== undefined) marks.set(cell, its)
    const from = Math.floor(cell / columns) * DOWN * across + (cell % columns) * ACROSS
    for (let i = 0; i < 8; i++) {
      const at = from + (i >> 1) * across + (i & 1)
      dots[at] = other.dots[at] ?? 0
    }
  }
}
/** Puts the dots of another picture of the same size on this one, so many rows of dots further down, but only above the row `until`. */
export const sink = (canvas: Canvas, other: Canvas, by: number, until: number): void => {
  const across = canvas.columns * ACROSS
  const end = Math.min(until, canvas.rows * DOWN) - by
  for (let y = 0; y < end; y++) {
    for (let x = 0; x < across; x++) {
      const code = other.dots[y * across + x] ?? 0
      if (code !== 0) dot(canvas, x, y + by, code)
    }
  }
}
/** Makes whatever stands in the upper half of a row of cells reach down to the end of it. */
export const stretch = ({ columns, dots }: Canvas, row: number): void => {
  const across = columns * ACROSS
  const from = row * DOWN * across
  for (const i of [2, 3]) dots.copyWithin(from + i * across, from + across, from + 2 * across)
}

const CHANNELS = COLORS.map(color => (color === undefined ? [0, 0, 0] : [1, 3, 5].map(at => parseInt(color.slice(at, at + 2), 16))))
/** How far two colors are apart. */
const apart = (a: number, b: number): number => (CHANNELS[a] ?? []).reduce((sum, value, i) => sum + (value - (CHANNELS[b]?.[i] ?? 0)) ** 2, 0)
const FULL = 255
/** Eyes: in a cell that is partly clear, they are left clear as well, as there is no room for a second color. */
const EYE = CODES.k
/**
 * The one cell that comes nearest to eight dots: a cell has room for two colors, or one where it is partly clear.
 * This runs for every cell of every picture that has anything in it, so it makes nothing it doesn't need.
 */
const eight = new Uint8Array(ACROSS * DOWN)
const BLANK: Run = [' ', undefined, undefined]
const cellOf = (marked: Mark | undefined): Run => {
  if (marked?.back !== undefined) return [marked.char, PALETTE[marked.ink], PALETTE[marked.back]]
  let blanks = 0
  let eyes = 0
  for (let i = 0; i < 8; i++) {
    if (eight[i] === 0) blanks += 1
    else if (eight[i] === EYE) eyes += 1
  }
  if (blanks === 8) return marked === undefined ? BLANK : [marked.char, PALETTE[marked.ink], undefined]
  const isPartly = blanks > 0 && blanks + eyes < 8
  let filled = 0
  let most = 0
  let next = 0
  let many = 0
  let fewer = 0
  for (let i = 0; i < 8; i++) {
    const code = eight[i] ?? 0
    if (code === 0 || (isPartly && code === EYE)) continue
    filled |= 1 << i
    // Counted where it comes up first.
    if (eight.indexOf(code) !== i) continue
    let count = 0
    for (let j = i; j < 8; j++) if (eight[j] === code) count += 1
    if (count > many) {
      next = most
      fewer = many
      most = code
      many = count
    } else if (count > fewer) {
      next = code
      fewer = count
    }
  }
  if (most === 0) return BLANK
  if (marked !== undefined) return [marked.char, PALETTE[marked.ink], filled === FULL ? COLORS[most] : undefined]
  if (filled !== FULL || next === 0) return [PATTERNS[filled] ?? ' ', COLORS[most], undefined]
  let pattern = 0
  for (let i = 0; i < 8; i++) {
    const code = eight[i] ?? 0
    if (code === next || (code !== most && apart(code, next) < apart(code, most))) pattern |= 1 << i
  }

  return [PATTERNS[pattern] ?? ' ', COLORS[next], COLORS[most]]
}
/** The whole picture, a row of the terminal at a time, with cells alike written as one. */
export const runsOf = ({ columns, rows, dots, marks, used }: Canvas): Run[][] => {
  const across = columns * ACROSS
  const picture: Run[][] = []
  for (let row = 0; row < rows; row++) {
    const runs: Run[] = []
    let last: Run | undefined
    // Empty cells are only counted, and written once something follows.
    let empty = 0
    const rest = (): void => {
      if (empty === 0) return
      if (last !== undefined && last[1] === undefined && last[2] === undefined) last[0] += ' '.repeat(empty)
      else runs.push((last = [' '.repeat(empty), undefined, undefined]))
      empty = 0
    }
    for (let column = 0; column < columns; column++) {
      const cell = row * columns + column
      if (used[cell] === 0) {
        empty += 1
        continue
      }
      const from = row * DOWN * across + column * ACROSS
      for (let i = 0; i < 8; i++) eight[i] = dots[from + (i >> 1) * across + (i & 1)] ?? 0
      const it = cellOf(marks.get(cell))
      if (it === BLANK) {
        empty += 1
        continue
      }
      rest()
      if (last !== undefined && last[1] === it[1] && last[2] === it[2]) last[0] += it[0]
      else runs.push((last = [it[0], it[1], it[2]]))
    }
    rest()
    picture.push(runs)
  }

  return picture
}
/** Whether two pictures are the same, which is known at the first cell that isn't. */
export const isSame = (a: readonly Run[][], b: readonly Run[][]): boolean =>
  a.length === b.length && a.every((runs, i) => runs.length === b[i]?.length && runs.every(([text, color, back], j) => { const its = b[i]?.[j]; return text === its?.[0] && color === its[1] && back === its[2] }))
