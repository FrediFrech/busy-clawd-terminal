import type { Act, Doing, Language } from '../types'
import { box, canvasOf, clear, DOWN, mark, sink, stamp, stretch, under, write } from './dots'
import type { Canvas, Ink, Sprite } from './dots'
import { isJustNew, newYearIn, signOf } from './season'
import type { Season } from './season'
import { BODY, BOTTLE, BOW, CACTUS, CHICK, CREW, EGG, EGG_REST, EGG_TOP, EYES, GIFT, HATS, LETTER, MUG, ROCKET, SMALL_GIFT, TREE, TULIP, BASKET } from './sprites'
import type { Eyes, Look } from './sprites'
import { WORDS } from './words'
import type { Place, Spot, Words } from './words'

/** Everything that stands on the prompt's own line, and how it moves. All times are in seconds, and all lengths in dots. */

/** How much of the terminal there is for him, in cells. The prompt's line runs through one of its rows. */
export type Room = {
  columns: number
  rows: number
  line: number
  /** Whether these are rows of his own above the line, and not the line itself: then everyone stands right at the bottom of them. */
  isOwn?: true
}
export type Poke = { what: string; at: number; count: number }
/** One who helps him: the number of the agent, which of the five it is, when it came, and when and how it left. */
export type Helper = { id: number; look: number; came: number; left?: number; isCut?: boolean }
/** Something that comes up out of the line or goes back into it, from 0 to 1. */
type Grown = Map<string, number>
export type Live = {
  doing: Doing
  act: Act
  /** When this act began, when anything last happened, and when he began to pass the time with something. */
  since: number
  heard: number
  played: number
  season: Season | undefined
  at: Date
  isLarge: boolean
  language: Language
  helpers: Helper[]
  pokes: Poke[]
  grown: Grown
  /** Where he is now, which may be on his way to somewhere else, and where his desk was last. */
  x: number
  desk: number | undefined
  letters: { id: number; way: 'out' | 'in'; to?: number; at: number }[]
  /** The last letter that was taken in. */
  read: number
  /** Whether motion is reduced on this computer: then there is one picture for everything he does. */
  isStill: boolean
}
/** What was drawn where, the last on top, to know what a click is on. */
export type Hit = { what: string; x: number; y: number; width: number; height: number }

const TAU = Math.PI * 2
/** Always the same number from 0 to 1 for the same `n`. */
export const chance = (n: number): number => {
  const x = Math.sin(n * 12.9898 + 4.1414) * 43758.5453

  return x - Math.floor(x)
}
const pick = <T>(from: readonly T[], n: number): T => from[((n % from.length) + from.length) % from.length] as T
/**
 * A hop: how high he is `t` seconds after he took off. Always an even number of dots, as hat and face would share cells
 * of the terminal otherwise, and those have no room for the colors of both.
 */
const hop = (t: number, high: number, lasts = 0.42): number => (t < 0 || t > lasts ? 0 : Math.round((high / 2) * Math.sin((Math.PI * t) / lasts)) * 2)
const hops = (t: number, high: number, times: number, lasts = 0.42): number => (t < 0 || t >= times * lasts ? 0 : hop(t % lasts, high * (1 - 0.25 * Math.floor(t / lasts)), lasts))

/** How long an answer to a click goes on. */
export const ANSWERS = 1.7
export const RISES = 0.35
const CHEERS = 2.2
/** How long he stays lively after anything happened. Then he sits down and rests, in the scene of the season. */
export const LIVELY = 24
/** And after this long he falls asleep there. */
export const DOZES = 3 * 60
/** How long one thing he passes the time with takes. */
export const PLAYS = 3.2

// ---- What is needed to draw ----

type Pen = {
  canvas: Canvas
  /** What flies about has a picture of its own: it is only seen where nothing else is. */
  air: Canvas
  room: Room
  /** Dots of the terminal for each dot of a drawing. */
  scale: 1 | 2
  /** Dots of a drawing from one side to the other. */
  width: number
  hits: Hit[]
  /** Whether nothing is written in a cell of the conversation. */
  isFree: (column: number, row: number) => boolean
  /** How far up it is, in dots of the drawing: where a hint is written above the prompt, that takes the place of the ground. */
  raised: number
  /** What everyone says, in the language he speaks. */
  words: Words
}
/** The same pen, but above the hint if there is one in these columns. */
const lift = (pen: Pen, x: number, width: number): Pen => {
  const row = pen.room.line - 1
  for (let column = Math.floor(across(pen, x) / 2); column < Math.ceil(across(pen, x + width) / 2); column++) {
    if (column >= 0 && column < pen.room.columns && !pen.isFree(column, row)) return { ...pen, raised: DOWN / pen.scale }
  }

  return pen
}
const across = ({ scale }: Pen, x: number): number => x * scale
/** The line is through the middle of its row: dots 0 and 1 of a drawing end right on it, and -1 is the lowest one above. */
const down = ({ scale, room, raised }: Pen, y: number): number => room.line * DOWN + (y - raised) * scale - (scale - 1) * 2
const put = (pen: Pen, sprite: Sprite, x: number, y: number, inks: Partial<Record<Ink, Ink>> = {}, isFlipped = false): void => {
  if (pen.scale === 1) return stamp(pen.canvas, sprite, across(pen, x), down(pen, y), inks, isFlipped)
  stamp(pen.canvas, sprite.flatMap(row => [row, row].map(it => [...it].map(dot => dot + dot).join(''))), across(pen, x), down(pen, y), inks, isFlipped)
}
const fill = (pen: Pen, x: number, y: number, width: number, height: number, ink: Ink): void => box(pen.canvas, across(pen, x), down(pen, y), width * pen.scale, height * pen.scale, ink)
/** A single dot of what flies about, which never covers anything that is written there. */
const fly = (pen: Pen, x: number, y: number, ink: Ink): void => {
  const [column, row] = [Math.floor(across(pen, x) / 2), Math.floor(down(pen, y) / DOWN)]
  if (row < pen.room.line && pen.isFree(column, row)) fill({ ...pen, canvas: pen.air }, x, y, 1, 1, ink)
}
/** A character that flies about. */
const flyChar = (pen: Pen, x: number, y: number, char: string, ink: Ink): void => {
  const [column, row] = [Math.floor(across(pen, x) / 2), Math.floor(down(pen, y) / DOWN)]
  if (row < pen.room.line && pen.isFree(column, row)) mark(pen.air, column, row, { char, ink })
}
/** What someone says, over their head: `x` is the middle of them, and `y` their highest dot. */
const say = (pen: Pen, x: number, y: number, words: string): void => {
  const text = ` ${words} `
  const column = Math.max(0, Math.min(pen.room.columns - text.length, Math.round(across(pen, x) / 2 - text.length / 2)))
  write(pen.canvas, column, Math.max(0, Math.floor(down(pen, y) / DOWN) - 1), text, 'k', 'w')
}
/** Legs are drawn with characters that have the line in them, so that it goes on under their feet. */
const legs = (pen: Pen, x: number, at: readonly number[], ink: Ink, up: number, step: number): void => {
  // In rows of his own the ground is lower. His body reaches down a bit then, or his legs would be too long for it.
  const lower = pen.room.isOwn ? 1 : 0
  if (lower > 0) fill(pen, x, -up, (at.at(-1) ?? 0) * 2 + 2, 1, ink)
  at.forEach((leg, i) => {
    // Walking, every other foot is in the air.
    if (step >= 0 && (i + step) % 2 === 0) return
    if (pen.raised > 0) return
    if (pen.scale === 1 && up === 0 && pen.room.isOwn === undefined) mark(pen.canvas, Math.floor(x / 2) + leg, pen.room.line, { char: '┸', ink })
    else fill(pen, x + leg * 2 + (leg * 2 < 4 ? 1 : 0), lower - up, 1, up === 0 ? 2 - lower : 2, ink)
  })
}
const touch = ({ hits, raised }: Pen, what: string, x: number, y: number, width: number, height: number): void => {
  // Whatever stands on the line can be clicked by all of the line's row.
  hits.push({ what, x, y: y - raised, width, height: y + height >= 2 ? height + 2 : height })
}

// ---- How he rests ----

type Rest = 'sits' | 'sleeps'
/** Every so often something small happens while he rests, by where he is. */
type Event = 'gift' | 'carol' | 'star' | 'firework' | 'sparkler' | 'bottle' | 'butterfly' | 'egg' | 'nod' | 'cactus' | 'stretch' | 'flurry' | 'sheep'
const EVENTS: Readonly<Record<Rest, Readonly<Record<Place, readonly Event[]>>>> = {
  sits: { weihnachten: ['gift', 'carol', 'star', 'flurry'], silvester: ['firework', 'sparkler', 'bottle'], ostern: ['butterfly', 'egg', 'carol'], ohne: ['nod', 'cactus', 'stretch'] },
  sleeps: { weihnachten: ['flurry', 'star'], silvester: ['firework'], ostern: ['butterfly', 'egg'], ohne: ['sheep'] },
}
const LASTS = 3.4
export const restOf = (live: Live, now: number): Rest | undefined => {
  if (live.isStill) return live.act === 'spent' ? 'sleeps' : undefined
  if (live.act === 'spent') return 'sleeps'
  if (isAtWork(live.act)) return undefined
  const quiet = now - live.heard

  return quiet > DOZES ? 'sleeps' : quiet > LIVELY ? 'sits' : undefined
}
export const eventOf = (live: Live, now: number): { is: Event; n: number; t: number } | undefined => {
  const rest = restOf(live, now)
  if (rest === undefined || live.isStill) return undefined
  const quiet = Math.max(0, now - live.heard - (rest === 'sits' ? LIVELY : 0))
  const every = rest === 'sits' ? 12 : 24
  const [n, t] = [Math.floor(quiet / every), (quiet % every) - 3]

  return t < 0 || t > LASTS ? undefined : { is: pick(EVENTS[rest][live.season ?? 'ohne'], n), n, t }
}
/** What moves by itself then, as if it had been clicked, but without a word. */
const NUDGED: Partial<Record<Event, readonly string[]>> = { gift: ['gift'], star: ['star'], bottle: ['bottle'], egg: ['eggred', 'egggold', 'eggblue'], cactus: ['cactus'] }
type Poked = { age: number; count: number; isSilent?: boolean }
/** How long ago something was clicked, or less than 0, and how often that was. */
const pokeOf = (live: Live, what: string, now: number): Poked => {
  const poke = live.pokes.findLast(it => it.what === what)
  if (poke !== undefined && now - poke.at <= ANSWERS) return { age: now - poke.at, count: poke.count }
  const event = eventOf(live, now)
  const age = (event?.t ?? 0) - 0.6
  if (event !== undefined && age >= 0 && age <= ANSWERS && pick(NUDGED[event.is] ?? [''], event.n) === what) return { age, count: event.n, isSilent: true }

  return { age: -1, count: 0 }
}

type Flying = 'hearts' | 'notes' | 'sparks' | 'snow' | 'petals' | 'confetti' | 'clover' | 'coins' | 'steam' | 'bubbles' | 'crumbs' | 'feathers'
const FLYING: Readonly<Record<Flying, { chars: readonly string[]; inks: readonly Ink[]; isFalling?: boolean }>> = {
  hearts: { chars: ['♥'], inks: ['r', 'p'] },
  notes: { chars: ['♪', '♫'], inks: ['y', 'b', 'p'] },
  sparks: { chars: ['+', '◆', '·'], inks: ['y', 'w'] },
  snow: { chars: ['•', '*', '·'], inks: ['w', 'W'], isFalling: true },
  petals: { chars: ['•', '°'], inks: ['p', 'w'] },
  confetti: { chars: [], inks: ['r', 'y', 'b', 'p', 'l', 'w'], isFalling: true },
  clover: { chars: ['♣'], inks: ['l', 'g'] },
  coins: { chars: ['●', '•'], inks: ['y', 'Y'], isFalling: true },
  steam: { chars: ['~', '≈'], inks: ['W', 'e'] },
  bubbles: { chars: ['°', '•', '○'], inks: ['w', 'y'] },
  crumbs: { chars: [], inks: ['n', 'c', 'w'], isFalling: true },
  feathers: { chars: ['\'', '`', '·'], inks: ['w', 'y'], isFalling: true },
}
/** Something light goes up from a place, or is thrown and comes down again. */
const burst = (pen: Pen, what: Flying, x: number, y: number, age: number, seed: number, many = 6): void => {
  const { chars, inks, isFalling = false } = FLYING[what]
  for (let i = 0; i < many; i++) {
    const t = age - chance(seed + i * 5) * 0.4
    const lasts = 0.8 + chance(seed + i * 3) * 0.6
    if (t < 0 || t > lasts) continue
    const side = ((i + 0.5) / many - 0.5) * 2
    const px = x + side * (isFalling ? 5 + 16 * t : 5) + (isFalling ? 0 : Math.sin(t * 5 + i) * 1.5)
    const py = isFalling ? y - (15 + chance(seed + i) * 10) * t + 26 * t * t : y - t * (9 + chance(seed + i) * 5)
    const ink = pick(inks, i)
    if (chars.length === 0) fly(pen, Math.round(px), Math.round(py), ink)
    else flyChar(pen, px, py, pick(chars, i), ink)
  }
}
/** A firework: it goes up, and bursts. */
const firework = (pen: Pen, x: number, top: number, age: number, seed: number): void => {
  const inks: readonly Ink[] = pick([['r', 'y'], ['b', 'w'], ['p', 'v'], ['l', 'y'], ['y', 'w']] as const, Math.floor(seed))
  if (age < 0.5) {
    const y = top + (1 - age / 0.5) * (-top - 2)
    fly(pen, x, Math.round(y), 'y')
    fly(pen, x, Math.round(y) + 2, 'Y')

    return
  }
  const t = age - 0.5
  if (t > 1) return
  for (let ring = 1; ring <= 2; ring++) {
    const radius = ring * 3.6 * Math.min(1, t * 3.4)
    const many = 6 * ring
    for (let i = 0; i < many; i++) {
      if (t > 0.65 && (i + ring) % 2 === 0) continue
      const angle = (i / many) * TAU + ring * 0.4
      fly(pen, Math.round(x + Math.cos(angle) * radius), Math.round(top + Math.sin(angle) * radius * 0.9 + t * t * 4), pick(inks, i + ring))
    }
  }
}

// ---- He himself ----

type Pose = { eyes: Eyes; up: number; dx: number; left: number; right: number; reach: number; step: number; squash: number; hat: number; isTurned: boolean }
/** Arms are given by how far up they are from where they rest. */
const AT_REST: Pose = { eyes: 'open', up: 0, dx: 0, left: 0, right: 0, reach: 0, step: -1, squash: 0, hat: 0, isTurned: false }
const UP = 4

/** He blinks now and then, by the clock, so that there is no need to look any more often than that. */
const EVERY = 6.5
export const BLINKS = 0.16
export const nextBlink = (now: number): number => {
  const from = Math.floor(now / EVERY)
  const at = from * EVERY + chance(from) * (EVERY - 1)

  return at > now ? at : (from + 1) * EVERY + chance(from + 1) * (EVERY - 1)
}
const isBlinking = (now: number): boolean => {
  const from = Math.floor(now / EVERY)
  const since = now - (from * EVERY + chance(from) * (EVERY - 1))

  return since >= 0 && since < BLINKS
}

const AT_DESK: readonly Act[] = ['command', 'reply', 'code', 'read', 'web', 'think', 'stuck', 'lost', 'pause', 'compact']
const WORKS: readonly Act[] = ['command', 'reply', 'code', 'read', 'web']
export const isAtWork = (act: Act): boolean => WORKS.includes(act) || act === 'think' || act === 'ponder' || act === 'team' || act === 'compact' || act === 'stuck'
export const isCheering = (live: Live, now: number): boolean => live.act === 'done' && now - live.since < CHEERS
export const isAsleep = (live: Live, now: number): boolean => restOf(live, now) === 'sleeps'
export const isPlaying = (live: Live, now: number): boolean => now - live.played < PLAYS && now >= live.played

/** What he does while he has nothing to do. */
const pastime = (n: number, t: number, pose: Pose): Pose => {
  switch (n % 6) {
    case 0: // looks about
      return { ...pose, eyes: t < 1 ? 'left' : t < 2 ? 'right' : 'open' }
    case 1: // hums and sways
      return { ...pose, eyes: 'happy', step: Math.floor(t * 4) % 2 }
    case 2: // waves at you
      return { ...pose, eyes: 'happy', right: UP + (Math.floor(t * 6) % 2) }
    case 3: // hops
      return { ...pose, eyes: 'happy', up: hops(t, 4, 3) }
    case 4: // stretches
      return { ...pose, eyes: t < 2 ? 'shut' : 'open', left: t < 2 ? UP : 0, right: t < 2 ? UP : 0, squash: t > 2 && t < 2.3 ? 2 : 0 }
    default: // his hat slips
      return { ...pose, eyes: t < 0.6 ? 'up' : t < 1.6 ? 'wide' : 'happy', hat: hop(t - 0.5, 5, 0.8), left: t > 0.4 && t < 1.5 ? UP : 0, right: t > 0.4 && t < 1.5 ? UP : 0 }
  }
}
/** He sits on the line, looks about now and then, and in the end he falls asleep. */
const resting = (live: Live, now: number, rest: Rest): Pose => {
  const pose: Pose = { ...AT_REST, up: -2 }
  const event = eventOf(live, now)
  const t = event?.t ?? 0
  if (rest === 'sleeps') {
    // He breathes, slowly.
    const breath = live.isStill ? 0 : (Math.floor(now / 2) % 2) * 2

    return { ...pose, eyes: event?.is === 'firework' && t > 0.7 && t < 2 ? 'wink' : 'shut', left: breath, right: breath }
  }
  const beat = Math.floor(t * 4) % 2
  switch (event?.is) {
    case 'gift':
    case 'egg':
    case 'bottle':
    case 'cactus':
      return { ...pose, eyes: t < 0.8 ? 'right' : t < 2 ? 'wide' : 'happy' }
    case 'carol':
      return { ...pose, eyes: 'happy', left: beat * 2, right: (1 - beat) * 2 }
    case 'star':
    case 'flurry':
      return { ...pose, eyes: t < 2 ? 'up' : 'happy' }
    case 'firework':
      return { ...pose, eyes: t < 0.6 ? 'up' : t < 1.7 ? 'wide' : 'happy', left: t > 0.6 && t < 1.7 ? UP : 0, right: t > 0.6 && t < 1.7 ? UP : 0 }
    case 'sparkler':
      return { ...pose, eyes: 'happy', right: UP }
    case 'butterfly':
      return { ...pose, eyes: t < 1.1 ? 'left' : t < 2.1 ? 'up' : 'right' }
    case 'nod':
      return t < 1.5 ? { ...pose, eyes: 'shut', left: t > 0.7 ? 0 : 2, right: t > 0.7 ? 0 : 2 } : t < 2.3 ? { ...pose, eyes: 'wide', up: t < 1.9 ? hop(t - 1.5, 4, 0.4) : -2, left: 2, right: 2 } : { ...pose, eyes: 'shut' }
    case 'stretch':
      return { ...pose, eyes: t < 2 ? 'shut' : 'open', left: t < 2 ? UP : 0, right: t < 2 ? UP : 0 }
  }

  // Slow enough to be drawn only twice a second.
  return { ...pose, eyes: Math.floor(now * 2) % 11 === 0 ? 'shut' : pick(['open', 'left', 'open', 'open', 'right', 'open'] as const, Math.floor(now / 3)) }
}
const acting = (live: Live, now: number): Pose => {
  const rest = restOf(live, now)
  if (rest !== undefined) return resting(live, now, rest)
  const t = now - live.since
  const blinks = isBlinking(now)
  switch (live.act) {
    case 'command':
    case 'code':
    case 'reply': {
      // He types in bursts, and looks at what he wrote in between.
      const burstOf = Math.floor(t / 1.6)
      const isTyping = t % 1.6 < 1.15 + chance(burstOf) * 0.4
      const beat = Math.floor(t * 9)

      return { ...AT_REST, eyes: blinks ? 'shut' : 'left', reach: 1, left: isTyping ? beat % 2 : 0, right: isTyping ? (beat + 1) % 2 : 0 }
    }
    case 'read':
    case 'web':
      return { ...AT_REST, eyes: blinks ? 'shut' : t % 2.4 < 1.8 ? 'left' : 'open', reach: 1, left: t % 1.2 < 0.15 ? 1 : 0 }
    case 'think':
    case 'ponder':
      return { ...AT_REST, eyes: blinks ? 'shut' : t % 5 < 3.6 ? 'up' : 'open', right: 2 }
    case 'team':
      return { ...AT_REST, eyes: blinks ? 'shut' : 'left', left: t % 6 < 1.2 ? UP + (Math.floor(t * 6) % 2) : 0 }
    case 'compact':
      return { ...AT_REST, eyes: 'left', reach: 1, left: t % 1 < 0.5 ? 3 : 0, squash: t % 1 < 0.5 ? 0 : 2 }
    case 'stuck':
    case 'lost':
      return { ...AT_REST, eyes: blinks ? 'shut' : 'sad' }
    case 'pause':
      return { ...AT_REST, eyes: blinks ? 'shut' : 'left' }
    case 'spent':
      return { ...AT_REST, eyes: 'asleep' }
    case 'done':
      if (t < CHEERS) return { ...AT_REST, eyes: 'happy', up: hops(t, 6, 3, 0.5), left: UP + (Math.floor(t * 8) % 2), right: UP + (Math.floor(t * 8 + 1) % 2) }
      if (t < 6) return { ...AT_REST, eyes: blinks ? 'shut' : 'happy' }
  }
  if (isPlaying(live, now)) return pastime(Math.floor(live.played), now - live.played, AT_REST)

  return { ...AT_REST, eyes: blinks ? 'shut' : 'open' }
}

type Answer = 'love' | 'laugh' | 'wave' | 'dance' | 'jump' | 'spin' | 'tip' | 'sneeze' | 'wink' | 'five'
/** What he does when he is clicked: a few things for each part of him, one after the other. */
const ANSWERS_TO: Readonly<Record<Spot, readonly Answer[]>> = { hat: ['tip', 'spin'], face: ['love', 'wink', 'laugh'], belly: ['laugh', 'sneeze'], arm: ['wave', 'five'], feet: ['dance', 'jump'] }
const FLIES_FOR: Readonly<Record<Place, Flying>> = { weihnachten: 'snow', silvester: 'confetti', ostern: 'petals', ohne: 'sparks' }
const FLIES: Readonly<Record<Answer, Flying | 'its'>> = { love: 'hearts', laugh: 'its', wave: 'sparks', dance: 'notes', jump: 'its', spin: 'sparks', tip: 'its', sneeze: 'its', wink: 'hearts', five: 'sparks' }
const answering = (how: Answer, t: number, pose: Pose): Pose => {
  const ends = t > ANSWERS - 0.25
  switch (how) {
    case 'love':
      return { ...pose, eyes: ends ? 'happy' : 'love', up: hops(t, 3, 2), dx: 0 }
    case 'laugh':
      return { ...pose, eyes: 'laugh', dx: ends ? 0 : [0, 1, 0, -1][Math.floor(t * 12) % 4] ?? 0, squash: (Math.floor(t * 8) % 2) * 2, left: 1, right: 1 }
    case 'wave':
      return { ...pose, eyes: 'happy', right: ends ? 0 : UP + (Math.floor(t * 9) % 2) }
    case 'five':
      return { ...pose, eyes: t < 0.3 ? 'wide' : 'happy', left: ends ? 0 : UP, right: ends ? 0 : UP, up: hop(t - 0.1, 6, 0.5) }
    case 'dance':
      return { ...pose, eyes: 'happy', dx: ends ? 0 : [0, 2, 0, -2][Math.floor(t * 6) % 4] ?? 0, step: ends ? -1 : Math.floor(t * 9) % 2, left: Math.floor(t * 6) % 2 === 0 ? UP : 0, right: Math.floor(t * 6) % 2 === 0 ? 0 : UP }
    case 'jump':
      return { ...pose, eyes: t < 0.8 ? 'wide' : 'happy', up: hop(t, 10, 0.65) + hop(t - 0.7, 4, 0.4), left: t < 0.65 ? UP : 0, right: t < 0.65 ? UP : 0, squash: t > 0.65 && t < 0.75 ? 2 : 0 }
    case 'spin': {
      const turn = Math.floor(t * 9)

      return ends || turn > 11 ? { ...pose, eyes: 'happy' } : { ...pose, eyes: pick(['right', 'open', 'left', 'open'] as const, turn), isTurned: turn % 4 === 1, up: hop(t, 4, 0.5) }
    }
    case 'tip':
      return { ...pose, eyes: t < 0.35 ? 'up' : t < 0.95 ? 'wide' : 'happy', hat: hop(t - 0.1, 8, 0.85), left: t < 1 ? UP : 0, right: t < 1 ? UP : 0 }
    case 'sneeze':
      return t < 0.55 ? { ...pose, eyes: 'shut', left: 1, right: 1 } : { ...pose, eyes: t < 0.9 ? 'laugh' : 'happy', squash: t < 0.75 ? 2 : 0, dx: t < 0.75 ? -2 : 0, hat: hop(t - 0.55, 4, 0.4) }
    default:
      return { ...pose, eyes: 'wink', right: t < 1 ? 1 : 0 }
  }
}

const WIDE = 14
const HAT_FOR = { weihnachten: 'santa', silvester: 'cone', ostern: 'ears' } as const
const him = (pen: Pen, live: Live, x: number, now: number, isWalking: boolean): void => {
  const place: Place = live.season ?? 'ohne'
  let pose = acting(live, now)
  if (isWalking) pose = { ...pose, step: Math.floor(now * 9) % 2 }
  let answer: { how: Answer; spot: Spot; age: number; count: number } | undefined
  for (const spot of ['hat', 'face', 'belly', 'arm', 'feet'] as const) {
    const { age, count } = pokeOf(live, `him:${spot}`, now)
    if (age >= 0 && (answer === undefined || age < answer.age)) answer = { how: pick(ANSWERS_TO[spot], count), spot, age, count }
  }
  if (answer !== undefined) pose = answering(answer.how, answer.age, { ...AT_REST })
  const bodyX = x + 2 + pose.dx
  const top = -6 - pose.up + pose.squash
  const isSitting = pose.up < 0
  if (!isSitting) legs(pen, bodyX, [0, 1, 3, 4], 'o', pose.up, pose.step)
  put(pen, BODY.slice(pose.squash), bodyX, top)
  // However low he is, his arms are above the line.
  const lowest = -2
  const near = 2 + pose.reach
  fill(pen, bodyX - near, Math.min(lowest, top + 3 - pose.left), near, 2, 'o')
  fill(pen, bodyX + 10, Math.min(lowest, top + 3 - pose.right), 2, 2, 'o')
  if (!pose.isTurned) for (const [ex, ey] of EYES[isSitting && pose.eyes === 'wide' ? 'tall' : pose.eyes]) if (pose.squash === 0 || ey < 6) fill(pen, bodyX + ex, top + ey - pose.squash / 2, 1, 1, pose.eyes === 'love' ? 'r' : 'k')
  const isNight = isAsleep(live, now) && answer === undefined
  // In the season he sleeps in the hat he has on.
  const hat: Sprite | undefined = live.season === 'silvester' && (top + 6) % 4 !== 0 ? HATS.lowcone : live.season !== undefined ? HATS[HAT_FOR[live.season]] : isNight ? HATS.night : undefined
  const hatTop = top - (hat?.length ?? 0) - pose.hat
  if (hat !== undefined) put(pen, hat, bodyX, hatTop)

  // In the air, all of the way down to the line is his feet.
  touch(pen, 'him:feet', x, top + 6, WIDE, -4 - top)
  touch(pen, 'him:belly', bodyX, top + 4, 10, 2)
  touch(pen, 'him:arm', x, top + 2, 2, 4)
  touch(pen, 'him:arm', x + 12, top + 2, 2, 4)
  touch(pen, 'him:face', bodyX, top + 2, 10, 2)
  // Without a hat, the top of his head is what there is to stroke.
  touch(pen, 'him:hat', bodyX, hat === undefined ? top - 1 : top - hat.length, 10, hat === undefined ? 3 : hat.length + 1)

  const middle = bodyX + 5
  if (isCheering(live, now) && answer === undefined) {
    const t = now - live.since
    burst(pen, 'confetti', middle, top - 4, t, live.since, 12)
    burst(pen, 'confetti', middle, top - 4, t - 0.8, live.since + 9, 10)
  }
  if (answer !== undefined) {
    const { how, spot, age, count } = answer
    const flies = FLIES[how] === 'its' ? FLIES_FOR[place] : (FLIES[how] as Flying)
    burst(pen, flies, middle, hatTop + 1, age - (how === 'sneeze' ? 0.55 : 0.1), count * 7, 8)
    if (age < ANSWERS - 0.1) say(pen, middle, Math.min(hatTop, top - (hat?.length ?? 0)), how === 'sneeze' ? pen.words.sneeze[age < 0.55 ? 0 : 1] : pick(pen.words.his[place][spot], count))
  } else if (isNight) {
    // They go up from him, one step a second.
    const beat = live.isStill ? 2 : Math.floor(now) % 5
    const from = top - 2
    if (beat > 0 && beat < 4) flyChar(pen, middle + 6, from - beat * 2, 'z', 'W')
    if (beat > 1) flyChar(pen, middle + 9, from - 4 - (beat - 1) * 2, 'Z', 'e')
  } else if (isPlaying(live, now) && !isAtWork(live.act) && Math.floor(live.played) % 6 === 1) burst(pen, 'notes', middle, hatTop, (now - live.played) % 1.6, live.played, 3)
  if (live.act === 'lost' || live.act === 'pause') flyChar(pen, middle, hatTop - 3, live.act === 'lost' ? '?' : '…', 'W')
}

const FLAP: readonly Sprite[] = [['v..v', 'vvvv', '.vv.', 'v..v'], ['.v..', '.vv.', '.vv.', '.v..']]
const SHEEP: Sprite = ['.wwwww..', 'wwwwwwKK', 'wwwwwwKK', '.wwwww..', '.K..K...']
/** What happens around him while he rests. */
const happening = (pen: Pen, live: Live, x: number, now: number): void => {
  const event = eventOf(live, now)
  if (event === undefined || live.pokes.length > 0) return
  const { is, n, t } = event
  const middle = x + 7
  if (is === 'carol') burst(pen, 'notes', middle, -13, t % 1.7, n + Math.floor(t / 1.7), 3)
  else if (is === 'firework') {
    firework(pen, middle - 16, -20, t, n)
    firework(pen, middle + 8, -22, t - 1.1, n + 2)
  } else if (is === 'sparkler') {
    fill(pen, x + 14, -11, 1, 5, 'Y')
    const beat = Math.floor(t * 10)
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * TAU + chance(beat + i) * 1.5
      const far = 1.5 + chance(beat * 3 + i) * 3
      fly(pen, Math.round(x + 14 + Math.cos(angle) * far), Math.round(-12 + Math.sin(angle) * far), i % 3 === 0 ? 'w' : 'y')
    }
  } else if (is === 'butterfly') {
    const along = t / LASTS
    const at = [Math.round(x - 18 + along * 50), Math.round(-16 - Math.sin(along * Math.PI) * 3 + Math.sin(t * 6) * 1.6)] as const
    pick(FLAP, Math.floor(t * 9)).forEach((row, j) => [...row].forEach((dot, i) => dot !== '.' && fly(pen, at[0] + i, at[1] + j, n % 2 === 0 ? 'v' : 'p')))
  } else if (is === 'sheep') {
    const along = t / LASTS
    // Two small hops, and one right over him.
    const high = along < 0.3 ? Math.abs(Math.sin((along / 0.15) * Math.PI)) * 3 : Math.sin(((along - 0.3) / 0.7) * Math.PI) * 17
    put(pen, SHEEP, Math.round(x - 24 + along * 50), Math.round(-7 - high))
  } else if (is === 'flurry') burst(pen, 'snow', middle, -16, t % 1.6, n * 3 + Math.floor(t / 1.6), 7)
}

/** What he is thinking: a bubble that fills up, dot by dot. */
const thought = (pen: Pen, x: number, now: number, live: Live): void => {
  const dots = Math.floor((now - live.since) * 2.2) % 4
  const [column, row] = [Math.floor(across(pen, x) / 2) - 6, Math.max(0, Math.floor(down(pen, -14) / DOWN))]
  write(pen.canvas, column, row, ` ${'•'.repeat(dots)}${' '.repeat(3 - dots)} `, 'K', 'w')
  mark(pen.canvas, column + 5, row + 1, { char: '•', ink: 'w' })
}

// ---- His laptop ----

const LAPTOP = 14
/**
 * A cell only has room for two colors. So the screen fills whole cells, two up and four across between the sides of its case,
 * and what is written in one of them is all of one color. The top of the case and the keys are in cells of their own.
 */
const screen = (pen: Pen, live: Live, x: number, now: number): void => {
  const { age, count } = pokeOf(live, 'laptop', now)
  const t = now - live.since
  const act = live.act === 'think' || live.act === 'pause' || live.act === 'lost' ? (live.doing.task ?? 'code') : live.act
  // It only ever jumps by a whole cell.
  const top = -8 - (age >= 0 && hops(age, 3, 2, 0.3) > 0 ? DOWN / pen.scale : 0)
  const isPage = act === 'reply' || act === 'read' || act === 'web'
  const back: Ink = live.act === 'stuck' ? 'R' : age >= 0 && count % 3 === 1 ? 'B' : isPage ? 'w' : 's'
  fill(pen, x, top - 1, 12, 9, 't')
  fill(pen, x + 1, top, 10, 8, back)
  fill(pen, x, top + 8, 12, -8 - top, 't')
  fill(pen, x, 0, LAPTOP, 2, 't')
  touch(pen, 'laptop', x, -9, LAPTOP, 11)
  if (age >= 0) {
    // It smiles back.
    for (const [ex, ey] of [[4, 2], [7, 2], [3, 4], [8, 4], [4, 5], [5, 5], [6, 5], [7, 5]] as const) fill(pen, x + ex, top + ey, 1, 1, isPage && count % 3 !== 1 ? 'k' : 'l')
    say(pen, x + 6, top - 1, pick(pen.words.things.laptop, count))
    burst(pen, 'sparks', x + 6, top - 2, age, count, 5)

    return
  }
  // It is only written on once it is all the way up.
  if ((live.grown.get('laptop') ?? 1) < 1) return
  if (live.act === 'stuck') {
    if (Math.floor(t * 2) % 2 === 0) fill(pen, x + 5, top + 1, 2, 3, 'w')
    fill(pen, x + 5, top + 5, 2, 1, 'w')

    return
  }
  const line = (y: number, from: number, width: number, ink: Ink): void => fill(pen, x + 2 + from, top + y, Math.max(0, Math.min(8 - from, width)), 1, ink)
  // What he works on goes by, two lines at a time, and the last one is still being written. While he thinks, it stands still.
  const goes = live.act === act ? t * (act === 'read' ? 0.9 : 1.4) : 0
  const first = Math.floor(goes)
  const long = (n: number): number => 3 + Math.floor(chance(n + 7) * 6)
  const written = live.act === act ? goes - first : 1
  const last = Math.ceil(written * long(first * 2 + 2))
  if (act === 'web') {
    // The bar at the top, with the address in it, and the page below.
    fill(pen, x + 1, top, 10, 4, 'b')
    fill(pen, x + 3, top + 1, 6, 2, 'w')
    // A picture, and a line beside it that is still loading.
    fill(pen, x + 2, top + 5, 2, 2, pick(['o', 'l', 'v'] as const, first))
    line(5, 3, last, 'T')

    return
  }
  if (act === 'read') {
    for (const row of [0, 1]) line(1 + row * 2, 0, long(first * 2 + row), 't')
    line(5, 0, long(first * 2 + 2), 't')
    // What he has read of this line, a cell at a time.
    line(5, 0, Math.min(long(first * 2 + 2), Math.ceil(last / 2) * 2), 'o')

    return
  }
  const inkOf = (n: number): Ink => (act === 'command' ? (n % 3 === 0 ? 'y' : 'l') : act === 'reply' ? (n % 4 === 0 ? 'o' : 'T') : pick(['b', 'o', 'l', 'v'] as const, n))
  const from = (n: number): number => (act === 'code' && n % 3 !== 0 ? 2 : 0)
  for (const row of [0, 1]) line(1 + row * 2, from(first * 2 + row), long(first * 2 + row), inkOf(first))
  line(5, from(first * 2 + 2), last, inkOf(first + 1))
}
/** A stack of papers, which he presses together, two sheets at a time. */
const papers = (pen: Pen, x: number, t: number): void => {
  const high = 8 - Math.floor(t % 4) * 2
  for (let i = 0; i < high; i += 2) fill(pen, x + 2, -i, 10, 2, i % 4 === 0 ? 'W' : 'w')
}

// ---- What stands beside him ----

/** `width` has the gap to the next in it. */
type Thing = { name: string; width: number; draw: (pen: Pen, x: number, live: Live, now: number) => void }
/** What a thing says and lets fly when it is clicked. */
const speak = (pen: Pen, words: readonly string[], x: number, y: number, flies: Flying, { age, count, isSilent }: Poked): void => {
  if (age < 0) return
  burst(pen, flies, x, y, age, count * 5, isSilent ? 4 : 7)
  if (age < ANSWERS - 0.1 && !isSilent) say(pen, x, y - 1, pick(words, count))
}
const gift: Thing = {
  name: 'gift',
  width: 8,
  draw: (pen, x, live, now) => {
    const poke = pokeOf(live, 'gift', now)
    // The lid only ever moves by a whole cell, as it has two colors of its own.
    const step = DOWN / pen.scale
    const lid = poke.age < 0 ? 0 : Math.round((hop(poke.age, 7, 0.9) + hop(poke.age - 0.95, 3, 0.35)) / step) * step
    if (lid > 2) flyChar(pen, x + 2, -5 - lid / 2, pick(['♥', '♪', '◆'], poke.count), pick(['p', 'b', 'y'] as const, poke.count))
    put(pen, GIFT.slice(2), x, -2)
    put(pen, GIFT.slice(0, 2), x, -4 - lid)
    put(pen, BOW, x, -6 - lid)
    touch(pen, 'gift', x, -6, 6, 8)
    speak(pen, pen.words.things.gift, x + 3, -15, 'confetti', poke)
  },
}
const BALLS = [[2, -8, 'r'], [3, -8, 'y'], [2, -4, 'b'], [3, -4, 'p']] as const
const tree: Thing = {
  name: 'tree',
  width: 14,
  draw: (pen, x, live, now) => {
    const [poke, star] = [pokeOf(live, 'tree', now), pokeOf(live, 'star', now)]
    const isShaken = poke.age >= 0 && poke.age < 1.2
    const sway = isShaken ? Math.round(Math.sin(poke.age * 16) * (1.3 - poke.age)) : 0
    // The higher, the further it sways.
    TREE.forEach((row, i) => put(pen, [row], x + (i < 8 ? sway : 0), i - 12))
    const beat = live.isStill ? 0 : Math.floor(isShaken ? poke.age * 9 : now)
    const inks: readonly Ink[] = ['r', 'y', 'b', 'p', 'w']
    BALLS.forEach(([column, y], i) => {
      const [at, row] = [Math.floor(across(pen, x) / 2) + column * pen.scale, Math.floor(down(pen, y) / DOWN) + (pen.scale - 1)]
      mark(pen.canvas, at, row, { char: '•', ink: pick(inks, i + beat) })
    })
    const isBig = star.age >= 0 && Math.floor(star.age * 7) % 2 === 0
    if (isBig) for (const [dx, dy] of [[3, -13], [8, -13], [5, -16], [6, -16]] as const) fly(pen, x + dx, dy, 'w')
    fill(pen, x + 5 + sway, -14, 2, 2, isBig ? 'w' : 'y')
    touch(pen, 'tree', x, -11, 12, 13)
    touch(pen, 'star', x + 4, -15, 4, 4)
    speak(pen, pen.words.things.tree, x + 6, -15, 'snow', poke)
    speak(pen, pen.words.things.star, x + 6, -16, 'sparks', star)
  },
}
const small: Thing = {
  name: 'small',
  width: 8,
  draw: (pen, x, live, now) => {
    const poke = pokeOf(live, 'small', now)
    const up = poke.age < 0 ? 0 : hops(poke.age, 6, 3)
    // Up on a hint, whatever would be in the line is hidden, and that is half of this one.
    put(pen, SMALL_GIFT, x, (pen.raised > 0 ? -4 : -2) - up)
    touch(pen, 'small', x, -4, 6, 6)
    speak(pen, pen.words.things.small, x + 3, -5, 'sparks', poke)
  },
}
const bottle: Thing = {
  name: 'bottle',
  width: 6,
  draw: (pen, x, live, now) => {
    const poke = pokeOf(live, 'bottle', now)
    const isOpen = poke.age >= 0.25
    // It shakes, but its foot stays on the line.
    put(pen, BOTTLE.slice(8), x, 0)
    put(pen, BOTTLE.slice(isOpen ? 1 : 0, 8), x + (poke.age >= 0 && !isOpen ? Math.floor(poke.age * 20) % 2 : 0), isOpen ? -7 : -8)
    if (isOpen) {
      const t = poke.age - 0.25
      const y = Math.round(-10 - 26 * t + 30 * t * t)
      if (y < -8) fly(pen, x + 1 + Math.round(t * 6), y, 'c')
      burst(pen, 'bubbles', x + 2, -8, t, poke.count, 9)
      if (t < 0.8) fill(pen, x + 1, -9, 2, 2, 'w')
    }
    touch(pen, 'bottle', x, -8, 4, 10)
    if (isOpen && poke.age < ANSWERS - 0.1 && !poke.isSilent) say(pen, x + 2, -11, pick(pen.words.things.bottle, poke.count))
  },
}
const rocket: Thing = {
  name: 'rocket',
  width: 8,
  draw: (pen, x, live, now) => {
    const poke = pokeOf(live, 'rocket', now)
    touch(pen, 'rocket', x, -8, 6, 10)
    // It shakes, takes off, bursts, and the next one is there.
    if (poke.age < 0 || poke.age < 0.35 || poke.age > ANSWERS - 0.2) {
      if (poke.age >= 0 && poke.age < 0.35) for (const i of [0, 1, 2]) fly(pen, x + 1 + i * 2, -1 + (i % 2), 'y')
      put(pen, ROCKET, x + (poke.age >= 0 && poke.age < 0.35 ? Math.floor(poke.age * 20) % 2 : 0), -8)
      if (pen.scale === 1 && pen.raised === 0 && pen.room.isOwn === undefined) mark(pen.canvas, Math.floor(x / 2) + 1, pen.room.line, { char: '┸', ink: 'n' })
      else fill(pen, x + 2, 0, 1, 2, 'n')
    } else firework(pen, x + 3, -21, poke.age - 0.35, poke.count)
    if (poke.age >= 0 && poke.age < ANSWERS - 0.3) say(pen, x + 3, -9, poke.age < 0.85 ? pick(pen.words.things.rocket, poke.count) : pen.words.bang)
  },
}
const sign: Thing = {
  name: 'sign',
  width: 14,
  draw: (pen, x, live, now) => {
    const poke = pokeOf(live, 'sign', now)
    const column = Math.floor(across(pen, x) / 2)
    const row = Math.floor(down(pen, -8) / DOWN) - (poke.age >= 0 && Math.floor(poke.age * 6) % 2 === 0 && poke.age < 1 ? 1 : 0)
    fill(pen, x + 4, -4, 2, 6, 'n')
    if (pen.scale === 2) box(pen.canvas, across(pen, x), row * DOWN, 24, 8, 'y')
    write(pen.canvas, column + (pen.scale - 1) * 3, row + (pen.scale - 1), signOf(live.at), 'k', 'y')
    touch(pen, 'sign', x, -8, 12, 10)
    speak(pen, [newYearIn(live.at, live.language)], x + 6, -13, 'confetti', poke)
  },
}
const basket: Thing = {
  name: 'basket',
  width: 14,
  draw: (pen, x, live, now) => {
    const all = pokeOf(live, 'basket', now)
    ;(['eggred', 'egggold', 'eggblue'] as const).forEach((name, i) => {
      const poke = pokeOf(live, name, now)
      const up = (poke.age < 0 ? 0 : hops(poke.age, 7, 2, 0.5)) + (all.age < 0 ? 0 : hop(all.age - i * 0.16, 6, 0.5))
      put(pen, EGG, x + i * 4, -8 - up, { r: pick(['r', 'y', 'b'] as const, i) })
    })
    put(pen, BASKET, x, -4)
    touch(pen, 'basket', x, -4, 12, 6)
    ;(['eggred', 'egggold', 'eggblue'] as const).forEach((name, i) => {
      touch(pen, name, x + i * 4, -9, 4, 5)
      speak(pen, pen.words.things[name], x + i * 4 + 2, -10, 'sparks', pokeOf(live, name, now))
    })
    speak(pen, pen.words.things.basket, x + 6, -10, 'confetti', all)
  },
}
const tulip: Thing = {
  name: 'tulip',
  width: 8,
  draw: (pen, x, live, now) => {
    const poke = pokeOf(live, 'tulip', now)
    const sway = poke.age < 0 || poke.age > 1.3 ? 0 : Math.round(Math.sin(poke.age * 9) * 1.4)
    put(pen, TULIP.slice(0, 4), x + sway, -8)
    put(pen, TULIP.slice(4), x, -4)
    touch(pen, 'tulip', x, -8, 6, 10)
    speak(pen, pen.words.things.tulip, x + 3, -9, 'petals', poke)
  },
}
const bigegg: Thing = {
  name: 'bigegg',
  width: 10,
  draw: (pen, x, live, now) => {
    const poke = pokeOf(live, 'bigegg', now)
    const isShaking = poke.age >= 0 && poke.age < 0.4
    const open = poke.age < 0.4 || poke.age > ANSWERS - 0.15 ? 0 : Math.min(4, Math.round((poke.age - 0.4) * 14))
    if (open > 0) put(pen, CHICK, x, -4 - open, Math.floor(poke.age * 5) % 3 === 0 ? { k: 'y' } : {})
    put(pen, EGG_TOP, x + (isShaking ? Math.floor(poke.age * 20) % 2 : 0), -8 - open)
    put(pen, EGG_REST, x, -4)
    touch(pen, 'bigegg', x, -8, 8, 10)
    if (poke.age >= 0.4) speak(pen, pen.words.things.bigegg, x + 4, -8 - 4, 'feathers', { age: poke.age - 0.4, count: poke.count })
  },
}
const mug: Thing = {
  name: 'mug',
  width: 10,
  draw: (pen, x, live, now) => {
    const poke = pokeOf(live, 'mug', now)
    put(pen, MUG, x, -4 - (poke.age < 0 ? 0 : hops(poke.age, 4, 2)))
    if (!live.isStill && poke.age < 0) {
      const beat = Math.floor(now)
      flyChar(pen, x + 2 + (beat % 2) * 2, -7, '~', 'W')
      flyChar(pen, x + 4 - (beat % 2) * 2, -11, '~', 'e')
    }
    touch(pen, 'mug', x, -5, 8, 7)
    speak(pen, pen.words.things.mug, x + 3, -6, 'steam', poke)
  },
}
const cactus: Thing = {
  name: 'cactus',
  width: 10,
  draw: (pen, x, live, now) => {
    const poke = pokeOf(live, 'cactus', now)
    const wide = poke.age >= 0 && poke.age < 0.8 ? Math.floor(poke.age * 14) % 2 : 0
    put(pen, CACTUS.slice(0, 7), x + wide, -8)
    put(pen, CACTUS.slice(7), x, -1)
    if (poke.age >= 0) fill(pen, x + 3, -10, 2, 2, 'p')
    touch(pen, 'cactus', x, -8, 8, 10)
    speak(pen, pen.words.things.cactus, x + 4, -11, 'petals', poke)
  },
}
/** What stands beside him, from the left. When there isn't room for all, the first are left out, and the others stay where they are. */
const THINGS_OF: Readonly<Record<Place, readonly Thing[]>> = { weihnachten: [small, gift, tree], silvester: [rocket, bottle, sign], ostern: [tulip, bigegg, basket], ohne: [cactus, mug] }

export const thingsOf = (season: Season | undefined): readonly string[] => THINGS_OF[season ?? 'ohne'].map(({ name }) => name)

// ---- Those who help him ----

type Move = 'hop' | 'shake' | 'dance' | 'spin' | 'duck'
/** How each of them answers, by who it is and where it was clicked. */
const MOVES: readonly (readonly [face: Move, hat: Move, item: Move])[] = [['hop', 'shake', 'dance'], ['shake', 'hop', 'spin'], ['duck', 'spin', 'hop'], ['dance', 'duck', 'shake'], ['spin', 'dance', 'hop']]
const LET_FLY: Readonly<Record<Place, readonly (readonly [face: Flying, hat: Flying, item: Flying])[]>> = {
  weihnachten: [['hearts', 'sparks', 'confetti'], ['notes', 'snow', 'notes'], ['snow', 'snow', 'snow'], ['crumbs', 'hearts', 'sparks'], ['hearts', 'sparks', 'sparks']],
  silvester: [['confetti', 'confetti', 'notes'], ['hearts', 'notes', 'clover'], ['clover', 'sparks', 'sparks'], ['bubbles', 'sparks', 'bubbles'], ['clover', 'clover', 'coins']],
  ostern: [['hearts', 'petals', 'crumbs'], ['feathers', 'feathers', 'sparks'], ['petals', 'feathers', 'petals'], ['hearts', 'notes', 'petals'], ['sparks', 'confetti', 'confetti']],
  ohne: [['hearts', 'sparks', 'notes'], ['sparks', 'confetti', 'sparks'], ['hearts', 'notes', 'confetti'], ['hearts', 'snow', 'sparks'], ['notes', 'notes', 'steam']],
}
const MINI = 10
/** What is of one color can be swung about. The rest is drawn to fit the terminal's cells, and is only ever lifted by a whole one. */
const isSwung = ({ item }: Look): boolean => new Set(item.join('').replaceAll('.', '')).size === 1
const SWUNG = new Set(Object.values(CREW).flatMap(crew => crew.filter(isSwung)))
const mini = (pen: Pen, live: Live, { id, look, came, left, isCut }: Helper, x: number, now: number): void => {
  const { isStill } = live
  const place: Place = live.season ?? 'ohne'
  const its = pick(CREW[place], look) as Look
  const { skin, eyes, arms = skin, isWinged = false, nose, belly, hat, item } = its
  const isLight = SWUNG.has(its)
  const t = now - came
  const gone = left === undefined ? -1 : now - left
  // They pop up out of the line, and go down again after a last hop.
  const sunk = Math.max(Math.round((1 - Math.min(1, t / RISES)) * 10), gone < 0.7 ? 0 : Math.min(12, Math.round((gone - 0.7) * 30)))
  let [up, dx, step, isTurned, isDucked, hatUp, itemUp] = [t < 0.8 ? hop(t - RISES, 4) : 0, 0, -1, false, false, 0, 0]
  if (gone >= 0 && gone < 0.7 && !isCut) up = hop(gone, 5, 0.5)
  // At work each keeps its own time: it swings what it holds, and now and then takes a step.
  if (gone < 0 && t > 1 && !isStill) {
    const beat = now * 2.2 + look * 0.37
    itemUp = isLight ? Math.floor(beat) % 2 : 0
    if (Math.floor(beat / 4) % 3 === look % 3) step = Math.floor(beat * 2) % 2
  }
  const spots = ['face', 'hat', 'item'] as const
  let answer: { which: 0 | 1 | 2; age: number; count: number } | undefined
  spots.forEach((spot, which) => {
    const { age, count } = pokeOf(live, `mini:${id}:${spot}`, now)
    if (age >= 0 && (answer === undefined || age < answer.age)) answer = { which: which as 0 | 1 | 2, age, count }
  })
  if (answer !== undefined) {
    const { which, age } = answer
    const move = pick(MOVES, look)[which]
    const ends = age > ANSWERS - 0.3
    step = -1
    itemUp = which !== 2 || ends ? 0 : isLight ? 1 + (Math.floor(age * 10) % 2) * 2 : (Math.floor(age * 6) % 2) * 4
    hatUp = which === 1 ? hop(age, 6, 0.6) + hop(age - 0.65, 3, 0.35) : 0
    if (move === 'hop') up = hops(age, 6, 3)
    else if (move === 'shake') dx = ends ? 0 : [0, 1, 0, -1][Math.floor(age * 14) % 4] ?? 0
    else if (move === 'dance') [dx, step] = ends ? [0, -1] : [Math.floor(age * 5) % 2 === 0 ? 0 : 2, Math.floor(age * 9) % 2]
    else if (move === 'spin') [isTurned, up] = [!ends && Math.floor(age * 9) % 3 === 1, hop(age, 4, 0.5)]
    else isDucked = !ends && Math.floor(age * 5) % 2 === 0
  }
  const bodyX = x + 2 + dx
  const top = -4 - up + (isDucked ? 1 : 0) + sunk
  // What is below the line is out of sight.
  const shown = (sprite: Sprite, y: number): Sprite => sprite.slice(0, Math.max(0, 2 - y))
  if (sunk === 0) legs(pen, bodyX, [0, 2], skin, up, step)
  const isShut = (!isStill && isBlinking(now + look * 1.3)) || (answer !== undefined && answer.age > 0.2 && answer.age < 1.2)
  // With something on its belly there is no room for a third color, so then its eyes are just gone while they are shut.
  const eye: Ink | undefined = isTurned || (isShut && belly !== undefined) ? undefined : isShut ? (skin === 'K' || skin === 'N' ? 'e' : 'd') : isCut && gone >= 0 ? 'r' : eyes
  const isSpotted = eye === undefined || eye === belly
  const spotsOn = belly === undefined ? undefined : [isSpotted ? belly : skin, skin, belly, skin, isSpotted ? belly : skin, skin].join('')
  const body = Array.from({ length: isDucked ? 3 : 4 }, (_, i) => (spotsOn !== undefined && i === (isDucked ? 2 : 3) ? spotsOn : skin.repeat(6)))
  put(pen, shown(body, top), bodyX, top)
  if (sunk < 4) {
    if (eye !== undefined) for (const at of [1, 4]) fill(pen, bodyX + at, top + 1, 1, 1, eye)
    if (nose !== undefined && !isTurned) fill(pen, bodyX + 2, top + 2, 2, 1, nose)
    fill(pen, bodyX - (isWinged ? 2 : 1), top + (isWinged ? 0 : 2), isWinged ? 2 : 1, isWinged ? 3 : 1, arms)
    const held = (isLight ? top + 3 : sunk - Math.round(up / DOWN) * DOWN) - item.length
    put(pen, shown(item, held), bodyX + 6, held - itemUp)
  }
  const hatTop = top - hat.length - hatUp
  put(pen, shown(hat, hatTop), bodyX, hatTop)
  touch(pen, `mini:${id}:face`, x, -4, MINI, 6)
  touch(pen, `mini:${id}:hat`, x + 2, -9, 6, 5)
  touch(pen, `mini:${id}:item`, x + 8, -8, 2, 8)
  if (answer !== undefined) {
    const { which, age, count } = answer
    burst(pen, pick(LET_FLY[place], look)[which], bodyX + 3, top - 5, age - 0.05, id * 11 + count, 6)
    if (age < ANSWERS - 0.1) say(pen, x + 5, -9, pick(pen.words.theirs[place], look)[which])
  }
  if (isCut && gone >= 0 && gone < 1.2) say(pen, x + 5, -9, pen.words.givesOut)
}

// ---- All of it ----

/** What falls or flies around while he is lively, and still a little of it while he rests. */
const ambient = (pen: Pen, live: Live, now: number): void => {
  const { season } = live
  const quiet = now - live.heard
  if (season === 'weihnachten' || season === 'ostern') {
    const high = Math.min(28, (pen.room.line * DOWN) / pen.scale)
    for (let i = 0; i < 9; i++) {
      const from = chance(i + 40) * high
      const speed = 3 + chance(i + 80) * 3
      const fallen = from + Math.min(quiet, LIVELY) * speed + Math.max(0, quiet - LIVELY) * 2
      const round = Math.floor(fallen / high)
      // Only a few go on falling once he rests.
      if (i > 3 && quiet > LIVELY && round > Math.floor((from + LIVELY * speed) / high)) continue
      const x = chance(i * 7 + round * 13) * pen.width + Math.sin(fallen * 0.3 + i) * 2
      fly(pen, Math.round(x), Math.round((fallen % high) - high), season === 'ostern' ? pick(['p', 'w', 'p'] as const, i) : i % 3 === 0 ? 'W' : 'w')
    }
  } else if (season === 'silvester') {
    const isNew = isJustNew(live.at)
    if (!isNew && quiet > LIVELY - 3) return
    const every = isNew ? 1.1 : 3.4
    const n = Math.floor(now / every)
    for (const back of [0, 1]) firework(pen, 6 + Math.round(chance(n - back) * (pen.width - 14)), -20 + Math.round(chance(n - back + 5) * 4), now - (n - back) * every, n - back)
  }
}

export type Layout = { x: number; things: readonly string[]; minis: Map<number, number>; desk: number | undefined }
/** Where everyone stands along the line. */
export const layoutOf = (live: Live, width: number, now: number): Layout => {
  const isAtDesk = AT_DESK.includes(live.act) && restOf(live, now) === undefined
  const crew = live.helpers.slice(0, MOST)
  let left = width - 2 - WIDE - crew.length * MINI
  const hasDesk = isAtDesk && left >= LAPTOP + 2
  if (hasDesk) left -= LAPTOP + 2
  const things: string[] = []
  let x = width
  for (const { name, width: takes } of [...THINGS_OF[live.season ?? 'ohne']].reverse()) {
    if (takes > left) break
    things.push(name)
    left -= takes
    x -= takes
  }
  const his = x - 2 - WIDE
  const desk = hasDesk ? his - LAPTOP - 2 : undefined

  return { x: his, things, minis: new Map(crew.map(({ id }, i): [number, number] => [id, (desk ?? his) - (crew.length - i) * MINI])), desk }
}
/** As many as there are places for. */
const MOST = 5
export const widthOf = ({ columns }: Room, scale: 1 | 2): number => (columns * 2) / scale
export const scaleOf = (live: Live, { line }: Room): 1 | 2 => (live.isLarge && live.helpers.length <= 1 && line >= 8 ? 2 : 1)

/** Draws something that is on its way up out of the line, or down into it: only what is above the line is to be seen. */
const sunken = (pen: Pen, grown: number, paint: (pen: Pen) => void): void => {
  if (grown >= 1) return paint(pen)
  if (grown <= 0) return
  const { room, canvas, scale } = pen
  const apart = canvasOf(room.columns, room.rows)
  paint({ ...pen, canvas: apart, hits: [] })
  sink(canvas, apart, Math.round((1 - grown) * 14) * scale, room.line * DOWN + 2)
}

/** Draws everything as it is at one moment. */
export const draw = (live: Live, room: Room, now: number, isFree: Pen['isFree']): { canvas: Canvas; hits: Hit[] } => {
  const scale = scaleOf(live, room)
  const canvas = canvasOf(room.columns, room.rows)
  const width = widthOf(room, scale)
  const air = canvasOf(room.columns, room.rows)
  const pen: Pen = { canvas, air, room, scale, width, hits: [], isFree, raised: 0, words: WORDS[live.language] }
  const { x, minis, desk } = layoutOf(live, width, now)
  if (!live.isStill && !isAtWork(live.act)) ambient(pen, live, now)

  let edge = width
  for (const thing of [...THINGS_OF[live.season ?? 'ohne']].reverse()) {
    edge -= thing.width
    const at = edge
    sunken(lift(pen, at, thing.width - 2), live.grown.get(thing.name) ?? 0, it => thing.draw(it, at, live, now))
  }
  const his = Math.round((live.isStill ? x : live.x) / 2) * 2
  const table = desk ?? live.desk
  if (table !== undefined) sunken(lift(pen, table, LAPTOP), live.grown.get('laptop') ?? 0, it => (live.act === 'compact' ? papers(it, table, now - live.since) : screen(it, live, table, now)))
  live.helpers.slice(0, MOST).forEach(helper => {
    const at = minis.get(helper.id) ?? 0
    mini(lift(pen, at, MINI), live, helper, at, now)
  })
  const own = lift(pen, his, WIDE)
  him(own, live, his, now, his !== x && !live.isStill)
  happening(own, live, his, now)
  if ((live.act === 'think' || live.act === 'ponder') && !live.pokes.some(({ what }) => what.startsWith('him'))) thought(own, his, now, live)
  for (const { way, at, to } of live.letters) {
    const t = (now - at) / FLIGHT
    if (t < 0 || t > 1) continue
    const from = his + 2
    const far = to === undefined ? from - 34 : (minis.get(to) ?? from - 34)
    const along = way === 'out' ? t : 1 - t
    put(pen, LETTER, Math.round((from + (far - from) * along) / 2) * 2, Math.round((-18 - Math.sin(along * Math.PI) * 4) / 4) * 4)
  }
  // Nothing is drawn over a hint, or below the line.
  for (let column = 0; column < room.columns; column++) {
    for (let row = room.line - 1; row < room.rows; row++) {
      if (row === room.line || (row < room.line && isFree(column, row))) continue
      clear(canvas, column, row)
    }
  }
  if (room.isOwn) stretch(canvas, room.line)
  under(canvas, air)

  return { canvas, hits: pen.hits }
}
/** What a click is on, if anything: the last thing that was drawn there. */
export const hitAt = (hits: readonly Hit[], live: Live, room: Room, column: number, row: number): string | undefined => {
  const scale = scaleOf(live, room)
  const x = (column * 2) / scale
  const y = ((row - room.line) * DOWN + (scale - 1) * 2) / scale

  return hits.findLast(it => x >= it.x && x < it.x + it.width && y >= it.y && y < it.y + it.height)?.what
}
/** How long a letter is in the air. */
export const FLIGHT = 1.3
/** A helper is out of sight this long after its work is over. */
export const GONE = 1.2
