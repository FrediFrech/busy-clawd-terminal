import type { ClientModule } from 'claude-code'

import type { Doing, Language, Settings } from '../types'
import { isSame, runsOf } from './dots'
import type { Run } from './dots'
import { isCountingDown, isJustNew, seasonAt } from './season'
import { ANSWERS, draw, eventOf, FLIGHT, GONE, hitAt, isAsleep, isAtWork, isCheering, isPlaying, layoutOf, LIVELY, restOf, RISES, scaleOf, widthOf } from './show'
import type { Hit, Live, Room } from './show'

/** `line` is the row that the prompt's own line runs through, if it is one of his. On the main screen he has rows of his own above it. */
export type Props = Doing & Pick<Settings, 'theme' | 'size'> & { language: Language; columns: number; rows: number; line: number; isCalm: boolean }

/**
 * How often he is drawn, in milliseconds. He is quick while someone is on the move, and slow while he rests: then he only
 * breathes and the lights go round, but he is never frozen. The terminal is given nothing to paint while nothing changed.
 */
const PACES = { quick: 50, lively: 100, steady: 200, calm: 250, resting: 500, sleeping: 1000 } as const
type Pace = keyof typeof PACES
/** After this long with the same work, he is drawn half as often. */
const LONG = 45
/** Dots he walks in a second, and how long the things beside him take to come up. */
const [WALKS, COMES_UP] = [30, 0.45]
/** He passes the time with something about this often. */
const PLAYS_EVERY = 7

type Drawn = { rows: Run[][]; columns: number }
/** Each drawn Clawd's own progress, kept beside its surface because a surface's state is read-only. */
type Mine = { live: Live; props: Props; hits: Hit[]; room: Room; last: number; counts: Map<string, number>; isFocused: boolean; wake: () => void }
const lives = new WeakMap<object, Mine>()

const seconds = (): number => Date.now() / 1000
/** Takes in what he is told: what he does, who helps him, and what was sent. */
const hear = (live: Live, props: Props, now: number, isFirst = false): void => {
  // What is over already when he is first drawn isn't acted out again.
  const at = isFirst ? now - 60 : now
  live.doing = props
  live.isLarge = props.size === 'gross'
  live.language = props.language
  if (live.act !== props.act || isFirst) {
    live.act = props.act
    live.since = isFirst && !isAtWork(props.act) ? at : now
  }
  for (const helper of live.helpers) {
    if (props.helpers.includes(helper.id)) {
      if (helper.left === undefined) continue
      helper.came = now
      delete helper.left
    } else if (helper.left === undefined) {
      helper.left = now
      helper.isCut = props.cut?.some(({ id }) => id === helper.id) ?? false
    }
  }
  for (const id of props.helpers) {
    if (!live.helpers.some(helper => helper.id === id)) live.helpers.push({ id, look: props.looks?.find(it => it.id === id)?.look ?? id % 5, came: at })
  }
  for (const { id, way, to } of props.mail ?? []) {
    if (live.letters.some(letter => letter.id === id) || id <= live.read) continue
    live.read = id
    if (!isFirst) live.letters.push({ id, way, at: now, ...(to !== undefined && { to }) })
  }
}
/** Whether nothing is drawn there. */
const isClear = ([, color, background]: Run): boolean => color === undefined && background === undefined
const isMoving = (live: Live, now: number, x: number): boolean =>
  live.pokes.length > 0 || live.letters.length > 0 || live.x !== x || isCheering(live, now) || [...live.grown.values()].some(grown => grown < 1) || live.helpers.some(({ came, left }) => left !== undefined || now - came < RISES + 0.5)

const Terminal: ClientModule<Props, Drawn> = (props, surface) => {
  const { Box, Text } = surface.elements
  let mine = lives.get(surface)

  /** Whether nothing is written there, by what the engine says is beneath him. */
  const look = (it: Mine): { isFree: (column: number, row: number) => boolean } => {
    const { columns, rows, line, isCalm } = it.props
    const beneath = isCalm ? [] : [...surface.beneath]
    const full = beneath.filter(({ x, y, columns: wide, rows: high, kind }) => kind === 'conversation' && high === 1 && y >= line && y < rows && x <= 0 && x + wide >= columns).map(({ y }) => y)
    it.room = { columns, rows, line: full.length > 0 ? Math.min(...full) : line, ...(isCalm && { isOwn: true }) }

    return { isFree: (column, row) => !beneath.some(({ x, y, columns: wide, rows: high }) => column >= x && column < x + wide && row >= y && row < y + high) }
  }
  const picture = (it: Mine, now: number): Run[][] => {
    const { isFree } = look(it)
    const { canvas, hits } = draw(it.live, it.room, now, isFree)
    it.hits = hits

    return runsOf(canvas)
  }

  if (mine === undefined) {
    const at = new Date()
    const now = seconds()
    const { columns, rows, line } = props
    const live: Live = {
      doing: props, act: props.act, since: now, heard: now, played: now, season: seasonAt(props.theme, at), at, isLarge: props.size === 'gross', language: props.language,
      helpers: [], pokes: [], grown: new Map(), x: 0, desk: undefined, letters: [], read: 0, isStill: surface.isMotionReduced,
    }
    const fresh: Mine = { live, props, hits: [], room: { columns, rows, line }, last: now, counts: new Map(), isFocused: surface.isWindowFocused, wake: () => undefined }
    mine = fresh
    lives.set(surface, fresh)
    hear(live, props, now, true)
    live.x = layoutOf(live, widthOf(fresh.room, scaleOf(live, fresh.room)), now).x
    let drawn: Run[][] = []
    let lookedAt = now
    let pace: Pace = 'quick'
    let stop = (): void => undefined

    const paceNow = (now: number, x: number): Pace => {
      const { isCalm } = fresh.props
      const slowest = (wanted: Pace): Pace => (isCalm && PACES[wanted] < PACES.calm ? 'calm' : wanted)
      const rest = restOf(live, now)
      if (surface.isMotionReduced) return 'sleeping'
      if (isMoving(live, now, x)) return slowest(surface.isWindowFocused || live.pokes.length > 0 ? 'quick' : 'steady')
      // With nobody looking he goes on in slow steps.
      if (!surface.isWindowFocused) return eventOf(live, now) !== undefined ? 'calm' : rest === 'sleeps' ? 'sleeping' : 'resting'
      if (isAtWork(live.act)) return slowest(now - live.since > LONG ? 'steady' : 'lively')
      if (isJustNew(live.at) && live.season === 'silvester') return slowest('lively')
      if (rest === undefined || eventOf(live, now) !== undefined) return slowest('lively')

      return rest === 'sits' || isCountingDown(live.at) ? 'resting' : 'sleeping'
    }
    const keep = (next: Pace): void => {
      if (next === pace) return
      pace = next
      stop()
      stop = surface.every(PACES[next], beat)
    }
    const beat = (): void => {
      const now = seconds()
      // After the computer was asleep, or a slow moment, nobody jumps ahead.
      const passed = Math.max(0, Math.min(0.25, now - fresh.last))
      fresh.last = now
      live.isStill = surface.isMotionReduced
      live.pokes = live.pokes.filter(({ at }) => now - at <= ANSWERS)
      live.letters = live.letters.filter(({ at }) => now - at <= FLIGHT)
      live.helpers = live.helpers.filter(({ left }) => left === undefined || now - left < GONE)
      if (now - lookedAt >= 1) {
        lookedAt = now
        live.at = new Date()
        const season = seasonAt(fresh.props.theme, live.at)
        if (season !== live.season) {
          live.season = season
          live.grown.clear()
          live.heard = now
        }
      }
      if (isAtWork(live.act)) live.heard = now
      else if (!isPlaying(live, now) && now - live.played > PLAYS_EVERY && now - live.heard < LIVELY - 4 && now - live.since > 6) live.played = now

      const { x, things, desk } = layoutOf(live, widthOf(fresh.room, scaleOf(live, fresh.room)), now)
      if (desk !== undefined) live.desk = desk
      const wanted = new Set([...things, ...(desk === undefined ? [] : ['laptop'])])
      for (const name of new Set([...wanted, ...live.grown.keys()])) {
        const grown = Math.min(1, (live.grown.get(name) ?? 0) + (wanted.has(name) ? 1 : -1) * (live.isStill ? 1 : passed / COMES_UP))
        if (grown > 0 || wanted.has(name)) live.grown.set(name, Math.max(0, grown))
        else live.grown.delete(name)
      }
      const steps = live.isStill ? Infinity : passed * WALKS
      live.x = Math.abs(x - live.x) <= steps ? x : live.x + Math.sign(x - live.x) * steps

      const rows = picture(fresh, now)
      if (!isSame(rows, drawn)) {
        drawn = rows
        surface.setState({ rows, columns: fresh.props.columns })
      }
      keep(paceNow(now, x))
    }
    stop = surface.every(PACES[pace], beat)
    fresh.wake = () => {
      live.heard = seconds()
      keep('quick')
    }

    surface.onPointer(event => {
      if (event.type !== 'down' || event.button !== 'left') return
      const what = hitAt(fresh.hits, live, fresh.room, event.fine?.x ?? event.x + 0.5, event.fine?.y ?? event.y + 0.5)
      if (what === undefined) return
      const count = fresh.counts.get(what) ?? 0
      fresh.counts.set(what, count + 1)
      live.pokes = [...live.pokes.filter(poke => poke.what !== what), { what, at: seconds(), count }]
      fresh.wake()
    })
  } else {
    if (mine.props !== props) {
      const isNews = JSON.stringify({ ...mine.props, columns: 0, rows: 0 }) !== JSON.stringify({ ...props, columns: 0, rows: 0 })
      mine.props = props
      if (isNews) {
        const { live } = mine
        const season = seasonAt(props.theme, live.at)
        if (season !== live.season) live.grown.clear()
        live.season = season
        hear(live, props, seconds())
        mine.wake()
      }
    }
    if (mine.isFocused !== surface.isWindowFocused) {
      mine.isFocused = surface.isWindowFocused
      // He gets up to greet whoever comes back, unless he is fast asleep.
      if (mine.isFocused && !isAsleep(mine.live, seconds())) mine.wake()
    }
  }

  const { columns, rows: height } = props
  const { state } = surface
  // What was drawn for another size is no use.
  const rows = state?.columns === columns && state.rows.length === height ? state.rows : picture(mine, seconds())

  // Every piece of text takes the terminal time, so what is clear around everyone is left out: whatever is under it shows either way.
  const first = rows.findIndex(runs => !runs.every(isClear))
  const last = rows.findLastIndex(runs => !runs.every(isClear))

  return (
    <Box flexDirection="column" width={columns} height={height} paddingTop={Math.max(0, first)}>
      {rows.slice(Math.max(0, first), last + 1).map(runs => (
        <Text wrap="truncate-end">
          {runs.map((run, i) => {
            const [text, color, background] = run
            if (isClear(run)) return i > 0 && i === runs.length - 1 ? undefined : text

            return (
              <Text {...(color !== undefined && { color })} {...(background !== undefined && { backgroundColor: background })}>
                {text}
              </Text>
            )
          })}
        </Text>
      ))}
    </Box>
  )
}

export default Terminal
