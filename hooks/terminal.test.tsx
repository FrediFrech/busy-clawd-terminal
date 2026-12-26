import { expect, test } from 'claude-code/testing'

import { comingUp, easterOf, seasonAt } from './season'
import type { Season } from './season'
import { draw, layoutOf, thingsOf } from './show'
import type { Live } from './show'
import { languageFor, WORDS } from './words'
import type { Act, Settings } from '../types'

/** As typed at the prompt. */
const typed = (args: string) => ({ command: 'clawd', args, origin: { kind: 'composer' }, presentation: { isFullscreen: true, columns: 140 } }) as const
const beside = () =>
  ({ plugin: 'busy-clawd-terminal', component: 'BesidePrompt', surface: 'terminal', viewport: { columns: 140, rows: 44, isFullscreen: true }, props: { maxColumns: 60, floatColumns: 40, floatRows: 8, isWorking: false, view: {} } }) as const

const SEASONS: readonly (readonly [day: string, season: Season | undefined])[] = [
  ['2026-11-30', undefined], ['2026-12-01', 'weihnachten'], ['2026-12-26', 'weihnachten'], ['2026-12-27', 'silvester'], ['2027-01-03', 'silvester'], ['2027-01-04', undefined],
  ['2027-03-13', undefined], ['2027-03-14', 'ostern'], ['2027-03-29', 'ostern'], ['2027-03-30', undefined], ['2028-04-02', 'ostern'], ['2028-04-17', 'ostern'], ['2028-04-18', undefined],
]
test('the theme goes by the date, and Easter by its year', () => {
  for (const [day, season] of SEASONS) {
    expect(seasonAt('auto', new Date(`${day}T00:00:00`))).toBe(season)
    expect(seasonAt('auto', new Date(`${day}T23:59:59`))).toBe(season)
    expect(seasonAt('ohne', new Date(`${day}T12:00:00`))).toBe(undefined)
  }
  for (const [year, month, day] of [[2026, 4, 5], [2027, 3, 28], [2028, 4, 16], [2038, 4, 25]] as const) expect([easterOf(year).getMonth() + 1, easterOf(year).getDate()]).toEqual([month, day])
  expect(comingUp(new Date(2027, 0, 10)).map(({ season }) => season)).toEqual(['ostern', 'weihnachten', 'silvester'])
})


test('he stands on the line of the prompt, rests, and answers a click', async ($, on) => {
  on('state.get', (_, e) => ({ value: { value: e.key === 'settings' ? { theme: 'ohne', size: 'klein', isOff: false } : undefined, version: 1 } }))
  const ui = await $.ui.mount(beside())
  const him = String((await ui.find({ type: 'Client' }))?.key)
  await ui.advance(4000)
  const before = JSON.stringify(await ui.drawn({ in: him }))
  expect(before).toMatch(/#d97757/)
  await ui.pointer({ type: 'down', x: 25, y: 8, button: 'left', in: him })
  await ui.advance(300)
  const after = JSON.stringify(await ui.drawn({ in: him }))
  expect(after === before).toBe(false)
  await ui.unmount()
})

test('the line of the prompt has no gaps under anyone, whatever happens', () => {
  const room = { columns: 40, rows: 14, line: 9 }
  const doing = { task: null, computer: 0, helpers: [], born: 0 }
  const gaps: string[] = []
  let feet = 0
  for (const season of ['weihnachten', 'silvester', 'ostern', undefined] as const) {
    for (const act of ['idle', 'code', 'think', 'team', 'done', 'compact', 'spent'] as const satisfies readonly Act[]) {
      for (const clicked of [undefined, 'him:hat', 'him:face', 'him:belly', 'him:arm', 'him:feet', ...thingsOf(season), 'mini:0:face', 'mini:1:hat', 'mini:2:item']) {
        for (const count of clicked === undefined ? [0] : act === 'idle' || act === 'team' ? [0, 1, 2] : []) {
          const live: Live = {
            doing: { ...doing, act }, act, since: 100, heard: 100, played: 90, season, at: new Date(2026, 11, 28), isLarge: false, language: count === 1 ? 'english' : 'deutsch',
            helpers: act === 'team' ? [0, 1, 2].map(id => ({ id, look: id + count, came: 90 })) : [], pokes: clicked === undefined ? [] : [{ what: clicked, at: 100, count }],
            grown: new Map([...thingsOf(season), 'laptop'].map(name => [name, 1])), x: 0, desk: undefined, letters: [], read: 0, isStill: false,
          }
          live.x = layoutOf(live, 80, 100).x
          for (const now of clicked === undefined ? [101, 106.3, 126, 128.5, 139, 141.2, 152, 300, 331.6] : [100.1, 100.35, 100.5, 100.8, 101.2, 101.55]) {
            const { canvas } = draw(live, room, now, () => true)
            for (let column = 0; column < room.columns; column++) {
              const cell = room.line * room.columns + column
              const at = (x: number, y: number) => canvas.dots[(room.line * 4 + y) * 80 + column * 2 + x] !== 0
              if (canvas.marks.get(cell)?.char === '┸') feet += 1
              const upper = [at(0, 0), at(1, 0), at(0, 1), at(1, 1)]
              if (upper.includes(true) && upper.includes(false)) gaps.push([season, act, clicked, count, now, column].join(' '))
              if (at(0, 2) || at(1, 2) || at(0, 3) || at(1, 3)) gaps.push(['below', season, act, clicked, count, now, column].join(' '))
            }
          }
        }
      }
    }
  }
  expect([...new Set(gaps.map(gap => gap.replace(/ \d+$/, '')))].slice(0, 40)).toEqual([])
  expect(feet > 0).toBe(true)
})

test('/clawd changes the theme and tells what comes next', async ($, on) => {
  const kept: unknown[] = []
  on('state.get', (_, e) => ({ value: { value: e.key === 'settings' ? { theme: 'auto', size: 'klein', isOff: false, language: 'deutsch' } : undefined, version: 1 } }))
  on('state.set', (_, e) => {
    kept.push(e)
    return { value: { isSet: true, version: 1 } }
  })
  on('store.set', (_, e) => {
    kept.push(e)
    return { value: undefined }
  })
  on('store.get', () => ({ value: undefined }))
  const said = await $.command.run(typed('ostern'))
  expect(said.text).toMatch(/Ostern/)
  expect(JSON.stringify(kept)).toMatch(/ostern/)
  expect((await $.command.run(typed('auto'))).text).toMatch(/Danach: /)
  expect((await $.command.run(typed(''))).text).toMatch(/Theme: /)
})

test('he speaks the language of the computer: German where that is German, and English everywhere else', () => {
  for (const locale of ['de', 'de-DE', 'de-AT', 'de_CH', 'DE-LI']) expect(languageFor(locale)).toBe('deutsch')
  for (const locale of ['en-US', 'en-GB', 'fr-FR', 'del', 'zh-CN', '']) expect(languageFor(locale)).toBe('english')
})

test('there is as much to say in both languages, and every word has room over the prompt', () => {
  const flat = (value: unknown): string[] => (typeof value === 'string' ? [value] : Object.values(Object(value)).flatMap(flat))
  const shape = (value: unknown): unknown => (typeof value === 'string' ? '' : Object.entries(Object(value)).map(([key, inner]) => [key, shape(inner)]))
  expect(shape(WORDS.english)).toEqual(shape(WORDS.deutsch))
  for (const word of [...flat(WORDS.english), ...flat(WORDS.deutsch)]) expect(word.length > 0 && word.length <= 16).toBe(true)
  expect(flat(WORDS.english).filter(word => /[äöüß]/i.test(word))).toEqual([])
})

test('/clawd understands both languages and answers in the one he speaks', async ($, on) => {
  let now: Settings = { theme: 'auto', size: 'klein', isOff: false, language: 'english' }
  let version = 1
  on('state.get', (_, e) => ({ value: { value: e.key === 'settings' ? now : undefined, version } }))
  on('state.set', (_, e) => {
    if (e.key === 'settings') now = e.value as Settings
    version += 1
    return { value: { isSet: true, version } }
  })
  on('store.set', () => ({ value: undefined }))
  const say = async (args: string) => (await $.command.run(typed(args))).text
  expect(await say('')).toMatch(/^Theme: auto, size: small\nAutomatic today .*Coming up: /)
  for (const [word, theme] of [['christmas', 'weihnachten'], ["New Year's Eve", 'silvester'], ['newyear', 'silvester'], ['easter', 'ostern'], ['none', 'ohne'], ['weihnachten', 'weihnachten'], ['auto', 'auto']] as const) {
    await say(word)
    expect(now.theme).toBe(theme)
  }
  expect(await say('big')).toMatch(/big now/)
  expect(now.size).toBe('gross')
  await say('off')
  expect(now.isOff).toBe(true)
  await say('on')
  expect(now.isOff).toBe(false)
  expect(await say('deutsch')).toBe('Clawd spricht jetzt Deutsch.')
  expect(now).toEqual({ theme: 'auto', size: 'gross', isOff: false, language: 'deutsch' })
  expect(await say('klein')).toBe('Clawd ist jetzt klein.')
  expect(await say('Englisch')).toBe('Clawd speaks English now.')
  // A word nobody knows changes nothing and shows the help.
  const before = JSON.stringify(now)
  expect(await say('constructor')).toMatch(/\/clawd christmas/)
  expect(JSON.stringify(now)).toBe(before)
})

test('he answers a click in his language', async ($, on) => {
  const says = (drawn: string, language: 'deutsch' | 'english') => Object.values(WORDS[language].his.ohne).flat().some(word => drawn.includes(` ${word} `))
  let language: Settings['language'] = 'english'
  on('state.get', (_, e) => ({ value: { value: e.key === 'settings' ? { theme: 'ohne', size: 'klein', isOff: false, language } : undefined, version: 1 } }))
  for (language of ['english', 'deutsch'] as const) {
    const ui = await $.ui.mount(beside())
    const him = String((await ui.find({ type: 'Client' }))?.key)
    await ui.advance(4000)
    await ui.pointer({ type: 'down', x: 25, y: 8, button: 'left', in: him })
    await ui.advance(300)
    const drawn = JSON.stringify(await ui.drawn({ in: him }))
    expect([says(drawn, 'english'), says(drawn, 'deutsch')]).toEqual([language === 'english', language === 'deutsch'])
    await ui.unmount()
  }
})
