import type { Language, Theme } from '../types'

/** The seasons, and when each begins and ends. */

export type Season = 'weihnachten' | 'silvester' | 'ostern'

const DECEMBER = 11
/** Easter Sunday of a year, by the Gregorian calendar's own rule, which is good for every year. */
export const easterOf = (year: number): Date => {
  const a = year % 19
  const [b, c] = [Math.floor(year / 100), year % 100]
  const h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7
  const m = Math.floor((a + 11 * h + 22 * l) / 451)
  const day = h + l - 7 * m + 114

  return new Date(year, Math.floor(day / 31) - 1, (day % 31) + 1)
}
/** Each season begins well before its day: Christmas with Advent, New Year's Eve right after Christmas, and Easter two weeks ahead. */
const daysOf = (year: number): readonly { season: Season; from: Date; to: Date }[] => {
  const easter = easterOf(year)
  const [month, sunday] = [easter.getMonth(), easter.getDate()]

  return [
    { season: 'silvester', from: new Date(year - 1, DECEMBER, 27), to: new Date(year, 0, 4) },
    { season: 'ostern', from: new Date(year, month, sunday - 14), to: new Date(year, month, sunday + 2) },
    { season: 'weihnachten', from: new Date(year, DECEMBER, 1), to: new Date(year, DECEMBER, 27) },
    { season: 'silvester', from: new Date(year, DECEMBER, 27), to: new Date(year + 1, 0, 4) },
  ]
}
/** Which season it is: the one that was asked for or, on `auto`, by the computer's own date. */
export const seasonAt = (theme: Theme, at: Date): Season | undefined => {
  if (theme !== 'auto') return theme === 'ohne' ? undefined : theme

  return daysOf(at.getFullYear()).find(({ from, to }) => at >= from && at < to)?.season
}
/** When the next seasons begin, on `auto`. */
export const comingUp = (at: Date): readonly { season: Season; from: Date }[] => [...daysOf(at.getFullYear()), ...daysOf(at.getFullYear() + 1).slice(1)].filter(({ from }) => from > at).slice(0, 3)

/** The year that New Year's Eve is about: the next one until midnight, and then the new one. */
export const yearAhead = (at: Date): number => at.getFullYear() + (at.getMonth() === 0 ? 0 : 1)
/** Milliseconds until the new year, or less than 0 once it is here. */
export const untilNewYear = (at: Date): number => new Date(yearAhead(at), 0, 1).getTime() - at.getTime()
const HOUR = 60 * 60_000
/** Whether he counts down by the second: in the last hour of the year. */
export const isCountingDown = (at: Date): boolean => untilNewYear(at) > 0 && untilNewYear(at) <= HOUR
/** Whether the new year has just begun, for as long as the fireworks go on. */
export const isJustNew = (at: Date): boolean => untilNewYear(at) <= 0 && untilNewYear(at) > -2 * 60_000
/** What his sign says, in six characters. */
export const signOf = (at: Date): string => {
  const left = untilNewYear(at)
  if (!isCountingDown(at)) return ` ${yearAhead(at)} `
  const seconds = Math.ceil(left / 1000)

  return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`.padStart(6)
}
/** How long it still is, said out loud. */
export const newYearIn = (at: Date, language: Language): string => {
  const left = untilNewYear(at)
  const isGerman = language === 'deutsch'
  if (left <= 0) return isGerman ? 'Frohes Neues!' : 'Happy New Year!'
  const [days, hours, minutes] = [Math.floor(left / (24 * HOUR)), Math.round(left / HOUR), Math.ceil(left / 60_000)]

  if (isGerman) return days > 1 ? `Noch ${days} Tage!` : hours > 1 ? `Noch ${hours} Stunden!` : `Noch ${minutes} Min!`

  return days > 1 ? `${days} days to go!` : hours > 1 ? `${hours} hours to go!` : `${minutes} min to go!`
}
