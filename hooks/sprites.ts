import type { Ink, Sprite } from './dots'

/** Every drawing, a letter for each dot. The letters are the colors in `PALETTE`. */

/**
 * Clawd as the desktop app has him, a little under half its size: his body is ten dots by six, on legs of two. His arms are
 * drawn apart, so that they can move. A cell only has room for two colors, so what he wears sits between his eyes.
 */
export const BODY: Sprite = ['oooooooooo', 'oooooooooo', 'oooooooooo', 'oooooooooo', 'oooooooooo', 'oooooooooo']

export type Eyes = 'open' | 'shut' | 'asleep' | 'happy' | 'laugh' | 'wide' | 'tall' | 'left' | 'right' | 'up' | 'love' | 'wink' | 'sad'
/** Where his eyes have dots, from the top left of his body. */
export const EYES: Readonly<Record<Eyes, readonly (readonly [x: number, y: number])[]>> = {
  open: [[2, 2], [2, 3], [7, 2], [7, 3]],
  shut: [[1, 3], [2, 3], [7, 3], [8, 3]],
  asleep: [[1, 4], [2, 4], [7, 4], [8, 4]],
  happy: [[1, 3], [2, 2], [3, 3], [6, 3], [7, 2], [8, 3]],
  laugh: [[1, 2], [2, 3], [1, 4], [8, 2], [7, 3], [8, 4]],
  wide: [[2, 2], [2, 3], [2, 4], [7, 2], [7, 3], [7, 4]],
  /** Wide open while he sits, where his face is lower. */
  tall: [[2, 1], [2, 2], [2, 3], [7, 1], [7, 2], [7, 3]],
  left: [[1, 2], [1, 3], [6, 2], [6, 3]],
  right: [[3, 2], [3, 3], [8, 2], [8, 3]],
  up: [[3, 2], [8, 2]],
  love: [[1, 2], [3, 2], [1, 3], [2, 3], [3, 3], [2, 4], [6, 2], [8, 2], [6, 3], [7, 3], [8, 3], [7, 4]],
  wink: [[2, 2], [2, 3], [7, 3], [8, 3]],
  sad: [[2, 3], [2, 4], [7, 3], [7, 4]],
}

/** What he wears, each as wide as his body and standing on it. */
export const HATS = {
  santa: ['.....rr...', '....rrrr..', '..rrrrrrww', '..rrrrrrww', '..wwwwww..', '..wwwwww..'],
  cone: ['....yy....', '....yy....', '....pp....', '....pp....', '...pppp...', '...pppp...', '..bbbbbb..', '..bbbbbb..'],
  /** The same while he sits, as the terminal's cells fall elsewhere on it then. */
  lowcone: ['....yy....', '....yy....', '....pp....', '....pp....', '....pp....', '....pp....', '..bbbbbb..', '..bbbbbb..'],
  ears: ['..ww..ww..', '..ww..ww..', '.wpw..wpw.', '.wpw..wpw.', '.wpw..wpw.', '.wpw..wpw.', '..ww..ww..', '..ww..ww..'],
  night: ['....bbb...', '...bbbbb..', '..bbbbbbww', '..bbbbbbww', '..wwwwww..', '..wwwwww..'],
} as const satisfies Readonly<Record<string, Sprite>>

export const TREE: Sprite = ['.....gg.....', '.....gg.....', '....gggg....', '...gggggg...', '....gggg....', '...gggggg...', '..gggggggg..', '.gggggggggg.', '...gggggg...', '..gggggggg..', '.gggggggggg.', 'gggggggggggg', '....nnnn....', '....nnnn....']
export const GIFT: Sprite = ['rryyrr', 'rryyrr', 'yyyyyy', 'rryyrr', 'rryyrr', 'rryyrr']
export const BOW: Sprite = ['yy..yy', '..yy..']
export const SMALL_GIFT: Sprite = ['bbwwbb', 'bbwwbb', 'bbwwbb', 'bbwwbb']
export const BOTTLE: Sprite = ['.yy.', '.yy.', '.yy.', '.yy.', 'gggg', 'gggg', 'wwww', 'wwww', 'gggg', 'gggg']
export const ROCKET: Sprite = ['..rr..', '..rr..', '.rrrr.', 'rrrrrr', 'wwwwww', 'bbbbbb', 'bbbbbb', 'wwwwww']
export const BASKET: Sprite = ['cccccccccccc', 'cnccnccnccnc', 'cccccccccccc', 'ccnccnccnccc', 'cccccccccccc', 'cccccccccccc']
export const EGG: Sprite = ['.rr.', 'rrrr', 'rrrr', 'rrrr']
/** The top of the big egg, which comes off, and the rest of it. */
export const EGG_TOP: Sprite = ['..pppp..', '.pppppp.', 'ppwppwpp', 'pppppppp']
export const EGG_REST: Sprite = ['mmmmmmmm', 'wwmmwwmm', 'mmwwmmww', 'mmmmmmmm', 'pppppppp', 'pppppppp']
export const CHICK: Sprite = ['yyyyyyyy', 'ykyyyyky', 'yyyrryyy', 'yyyyyyyy']
export const TULIP: Sprite = ['p.pp.p', 'pppppp', 'pppppp', '.pppp.', '..ll..', '..ll..', 'l.ll.l', '.llll.', '..ll..', '..ll..']
export const MUG: Sprite = ['wNNNNw..', 'wwwwwwww', 'wwwwww.w', 'wwwwwwww', 'wwwwww..', 'wwwwww..']
export const CACTUS: Sprite = ['...gg...', '..gggg..', 'g.gggg.g', 'g.gggg.g', 'gggggggg', '..gggg..', '..gggg..', '..cccc..', '..cccc..', '..cccc..']

/**
 * One who helps him: the body, its eyes, what is in the middle of its face, and what it wears and holds. A cell of the terminal
 * is two dots by four, and has room for two colors, or for one where it is partly clear. A hat ends on a whole cell, and so does
 * what they hold if it has more than one color.
 */
export type Look = { skin: Ink; eyes: Ink; arms?: Ink; isWinged?: boolean; nose?: Ink; belly?: Ink; hat: Sprite; item: Sprite }
export const CREW: Readonly<Record<'weihnachten' | 'silvester' | 'ostern' | 'ohne', readonly Look[]>> = {
  weihnachten: [
    { skin: 'o', eyes: 'k', hat: ['..yy..', '..gg..', '.gggg.', 'gggggg'], item: ['bb', 'yy', 'bb', 'bb'] },
    { skin: 'c', eyes: 'k', nose: 'r', hat: ['n....n', 'nn..nn', '.n..n.', '.n..n.'], item: ['yy', 'yy', 'yy', 'yy'] },
    { skin: 'w', eyes: 'k', nose: 'y', hat: ['.KKKK.', '.KKKK.', '.KrrK.', 'KKKKKK'], item: ['..', 'WW', 'WW', 'WW'] },
    { skin: 'n', eyes: 'w', belly: 'w', hat: ['......', 'pp..pp', 'pppppp', 'pp..pp'], item: ['rr', 'ww', 'rr', 'ww', 'rr', 'ww', 'rr', 'ww'] },
    { skin: 'o', eyes: 'k', arms: 'w', isWinged: true, hat: ['.yyyy.', 'y....y', '.yyyy.', '......'], item: ['yy', 'yy', '..', '..'] },
  ],
  silvester: [
    { skin: 'o', eyes: 'k', hat: ['..yy..', '..bb..', '.bbbb.', '.bbbb.'], item: ['.y', 'yy', '.y', '..'] },
    { skin: 'p', eyes: 'k', nose: 'P', hat: ['......', '......', 'P....P', 'PP..PP'], item: ['gg', 'gg', '.g', '.g'] },
    { skin: 'K', eyes: 'w', hat: ['.eeee.', '.eeee.', '.eeee.', 'eeeeee'], item: ['cc', 'c.', 'cc', 'c.', 'cc', 'c.'] },
    { skin: 'o', eyes: 'k', hat: ['.yyyy.', '.yyyy.', '.yrry.', 'yyyyyy'], item: ['yy', 'yy', 'w.', 'w.', 'ww', '..'] },
    { skin: 'g', eyes: 'w', hat: ['ll..ll', 'llllll', '.llll.', 'll..ll'], item: ['yy', 'yy', 'yy', '..'] },
  ],
  ostern: [
    { skin: 'w', eyes: 'k', nose: 'p', hat: ['w....w', 'ww..ww', 'ww..ww', 'ww..ww'], item: ['ll', 'll', 'oo', 'oo', 'oo', 'o.'] },
    { skin: 'y', eyes: 'k', nose: 'r', hat: ['......', '......', '..yy..', '.yyyy.'], item: ['..', 'w.', 'ww', 'ww'] },
    { skin: 'N', eyes: 'w', arms: 'w', hat: ['......', '.wwww.', 'wwwwww', 'wwwwww'], item: ['ww', 'yy', 'yy', 'ww', 'l.', 'l.', 'l.', '..'] },
    { skin: 'r', eyes: 'k', belly: 'k', hat: ['K....K', '.K..K.', 'KKKKKK', 'KKKKKK'], item: ['ll', 'll', 'l.', 'l.'] },
    { skin: 'm', eyes: 'k', belly: 'p', hat: ['......', '......', '..pp..', '.pppp.'], item: ['pp', 'pp', 'n.', 'n.', 'n.', '..'] },
  ],
  ohne: [
    { skin: 'o', eyes: 'k', hat: ['......', '..gg..', '.gggg.', 'gggggg'], item: ['yy', 'yy', 'yy', 'y.'] },
    { skin: 'o', eyes: 'k', hat: ['......', '.yyyy.', 'yyyyyy', 'yyyyyy'], item: ['tt', 'tt', 't.', 't.'] },
    { skin: 'o', eyes: 'k', hat: ['......', '......', '.bbbb.', 'bbbbbb'], item: ['bb', 'ww', 'ww', 'bb'] },
    { skin: 'o', eyes: 'k', hat: ['..ww..', '..ww..', 'rrrrrr', 'rrrrrr', 'rrrrrr', 'wwwwww'], item: ['ww', 'ww', 'e.', 'e.', 'e.', '..'] },
    { skin: 'o', eyes: 'k', hat: ['......', '.vvvv.', 'v....v', 'v....v'], item: ['..', 'ww', 'ww', 'ww'] },
  ],
}

/** A letter on its way. */
export const LETTER: Sprite = ['wwwwwwww', 'wewwwwew', 'wwewweww', 'wwweewww']
