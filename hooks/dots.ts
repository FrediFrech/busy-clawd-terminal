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
export type Canvas = { readonly columns: number; readonly rows: number; readonly dots: (Ink | undefined)[]; readonly marks: Map<number, Mark> }

export const canvasOf = (columns: number, rows: number): Canvas => ({ columns, rows, dots: new Array<Ink | undefined>(columns * ACROSS * rows * DOWN).fill(undefined), marks: new Map() })
export const plot = ({ columns, rows, dots }: Canvas, x: number, y: number, ink: Ink | undefined): void => {
  if (x >= 0 && y >= 0 && x < columns * ACROSS && y < rows * DOWN) dots[Math.floor(y) * columns * ACROSS + Math.floor(x)] = ink
}
export const box = (canvas: Canvas, x: number, y: number, width: number, height: number, ink: Ink | undefined): void => {
  for (let i = 0; i < width; i++) for (let j = 0; j < height; j++) plot(canvas, x + i, y + j, ink)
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
export const mark = ({ columns, rows, marks }: Canvas, column: number, row: number, is: Mark): void => {
  if (column >= 0 && row >= 0 && column < columns && row < rows) marks.set(row * columns + column, is)
}
/** Words on a strip of paper, as far as the canvas goes. */
export const write = (canvas: Canvas, column: number, row: number, words: string, ink: Ink, back?: Ink): void =>
  [...words].forEach((char, i) => mark(canvas, column + i, row, { char, ink, ...(back !== undefined && { back }) }))

/** Puts another picture of the same size behind this one: a cell of it is only seen where this one has nothing at all. */
export const under = ({ columns, rows, dots, marks }: Canvas, other: Canvas): void => {
  const across = columns * ACROSS
  for (let cell = 0; cell < columns * rows; cell++) {
    if (marks.has(cell)) continue
    const from = Math.floor(cell / columns) * DOWN * across + (cell % columns) * ACROSS
    const at = (i: number): number => from + (i >> 1) * across + (i & 1)
    let isEmpty = true
    for (let i = 0; i < 8 && isEmpty; i++) isEmpty = dots[at(i)] === undefined
    if (!isEmpty) continue
    const its = other.marks.get(cell)
    if (its !== undefined) marks.set(cell, its)
    for (let i = 0; i < 8; i++) dots[at(i)] = other.dots[at(i)]
  }
}

const channels = (ink: Ink): number[] => [1, 3, 5].map(at => parseInt(PALETTE[ink].slice(at, at + 2), 16))
const apart = (a: Ink, b: Ink): number => {
  const [one, other] = [channels(a), channels(b)]

  return one.reduce((sum, value, i) => sum + (value - (other[i] ?? 0)) ** 2, 0)
}
const FULL = 255
/** Eyes: in a cell that is partly clear, they are left clear as well, as there is no room for a second color. */
const EYE: Ink = 'k'
/**
 * The one cell that comes nearest to eight dots: a cell has room for two colors, or one where it is partly clear.
 * This runs for every cell of every picture, so it makes nothing it doesn't need.
 */
const eight: (Ink | undefined)[] = new Array<Ink | undefined>(ACROSS * DOWN).fill(undefined)
const BLANK: Run = [' ', undefined, undefined]
const cellOf = (marked: Mark | undefined): Run => {
  let [blanks, eyes] = [0, 0]
  for (const ink of eight) {
    if (ink === undefined) blanks += 1
    else if (ink === EYE) eyes += 1
  }
  if (marked?.back !== undefined) return [marked.char, PALETTE[marked.ink], PALETTE[marked.back]]
  if (blanks === 8) return marked === undefined ? BLANK : [marked.char, PALETTE[marked.ink], undefined]
  const isPartly = blanks > 0 && blanks + eyes < 8
  let filled = 0
  let [most, next]: (Ink | undefined)[] = []
  let [many, fewer] = [0, 0]
  for (let i = 0; i < 8; i++) {
    const ink = eight[i]
    if (ink === undefined || (isPartly && ink === EYE)) continue
    filled |= 1 << i
    // Counted where it comes up first.
    if (eight.indexOf(ink) !== i) continue
    let count = 0
    for (const other of eight) if (other === ink) count += 1
    if (count > many) [next, fewer, most, many] = [most, many, ink, count]
    else if (count > fewer) [next, fewer] = [ink, count]
  }
  if (most === undefined) return BLANK
  if (marked !== undefined) return [marked.char, PALETTE[marked.ink], filled === FULL ? PALETTE[most] : undefined]
  if (filled !== FULL || next === undefined) return [PATTERNS[filled] ?? ' ', PALETTE[most], undefined]
  let pattern = 0
  for (let i = 0; i < 8; i++) {
    const ink = eight[i]
    if (ink === next || (ink !== undefined && ink !== most && apart(ink, next) < apart(ink, most))) pattern |= 1 << i
  }

  return [PATTERNS[pattern] ?? ' ', PALETTE[next], PALETTE[most]]
}
/** The whole picture, a row of the terminal at a time, with cells alike written as one. */
export const runsOf = ({ columns, rows, dots, marks }: Canvas): Run[][] => {
  const across = columns * ACROSS
  const picture: Run[][] = []
  for (let row = 0; row < rows; row++) {
    const runs: Run[] = []
    for (let column = 0; column < columns; column++) {
      const from = row * DOWN * across + column * ACROSS
      for (let i = 0; i < 8; i++) eight[i] = dots[from + (i >> 1) * across + (i & 1)]
      const [text, color, background] = cellOf(marks.get(row * columns + column))
      const last = runs[runs.length - 1]
      if (last !== undefined && last[1] === color && last[2] === background) last[0] += text
      else runs.push([text, color, background])
    }
    picture.push(runs)
  }

  return picture
}
