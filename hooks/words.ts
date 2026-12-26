import type { Language } from '../types'
import type { Season } from './season'

/** What everyone says when they are clicked, in both languages. Each has words of their own, in every season. */
export type Place = Season | 'ohne'
/** Where on him the click was. */
export type Spot = 'hat' | 'face' | 'belly' | 'arm' | 'feet'
type Thing = 'gift' | 'tree' | 'star' | 'small' | 'bottle' | 'rocket' | 'basket' | 'eggred' | 'egggold' | 'eggblue' | 'tulip' | 'bigegg' | 'mug' | 'cactus' | 'laptop'
/** One of the five who help him, by where they were clicked: the face, what they wear, and what they hold. */
type Theirs = readonly [face: string, hat: string, item: string]

export type Words = {
  his: Readonly<Record<Place, Readonly<Record<Spot, readonly string[]>>>>
  theirs: Readonly<Record<Place, readonly [Theirs, Theirs, Theirs, Theirs, Theirs]>>
  /** What his things say. */
  things: Readonly<Record<Thing, readonly string[]>>
  /** Before he sneezes, and as he does. */
  sneeze: readonly [before: string, then: string]
  /** The rocket, as it bursts, and a helper whose work came to nothing. */
  bang: string
  givesOut: string
}

const DEUTSCH: Words = {
  his: {
    weihnachten: { hat: ['Meine Mütze!', 'Hui!'], face: ['Ho ho ho!', 'Frohes Fest!', 'Hihi!'], belly: ['Voller Kekse!', 'Das kitzelt!'], arm: ['Hallo!', 'High five!'], feet: ['Jingle Bells!', 'Kalte Füße!'] },
    silvester: { hat: ['Partyhut!', 'Hoppla!'], face: ['Guten Rutsch!', 'Prost!', 'Hihi!'], belly: ['Voller Raclette!', 'Das kitzelt!'], arm: ['Hallo!', 'High five!'], feet: ['Konfetti!', 'Tanzen!'] },
    ostern: { hat: ['Meine Ohren!', 'Lausch!'], face: ['Frohe Ostern!', 'Schnupper!', 'Hihi!'], belly: ['Voller Schoki!', 'Das kitzelt!'], arm: ['Hallo!', 'High five!'], feet: ['Hoppel hoppel!', 'Hopp!'] },
    ohne: { hat: ['Nanu?', 'Kopfkraulen!'], face: ['Hihi!', 'Hallo du!', 'Hehe!'], belly: ['Das kitzelt!', 'Hahaha!'], arm: ['Hallo!', 'High five!'], feet: ['Steptanz!', 'Hopp!'] },
  },
  theirs: {
    weihnachten: [
      ['Wichtelwerk!', 'Zipfel!', 'Eingepackt!'],
      ['Röhr!', 'Mein Geweih!', 'Klingeling!'],
      ['Brrr!', 'Zylinder!', 'Schneeball!'],
      ['Knusper!', 'Schleife!', 'Zuckerstange!'],
      ['Halleluja!', 'Heiligenschein!', 'Sternchen!'],
    ],
    silvester: [
      ['Juhu!', 'Partyhut!', 'Tröööt!'],
      ['Oink!', 'Öhrchen!', 'Glücksklee!'],
      ['Viel Glück!', 'Rußig!', 'Leiter!'],
      ['Zum Wohl!', 'Schick!', 'Klirr!'],
      ['Glück gehabt!', 'Vierblättrig!', 'Kling!'],
    ],
    ostern: [
      ['Mümmel!', 'Löffelchen!', 'Möhre!'],
      ['Piep!', 'Flaum!', 'Knack!'],
      ['Mäh!', 'Flauschig!', 'Blümchen!'],
      ['Krabbel!', 'Fühler!', 'Blättchen!'],
      ['Bin ein Ei!', 'Glatt!', 'Mal mich!'],
    ],
    ohne: [
      ['Bin dabei!', 'Kappe!', 'Kritzel!'],
      ['Zack zack!', 'Helm auf!', 'Schraub!'],
      ['Lese!', 'Blaumütze!', 'Umblättern!'],
      ['Hab dich!', 'Bommel!', 'Lupe!'],
      ['La la la!', 'Musik!', 'Schlürf!'],
    ],
  },
  things: {
    gift: ['Überraschung!', 'Für dich!', 'Noch eins!'],
    tree: ['O Tannenbaum!', 'Glitzer!'],
    star: ['Funkel!', 'Wünsch dir was!'],
    small: ['Nicht schütteln!', 'Hüpf!'],
    bottle: ['Plopp!', 'Prost!'],
    rocket: ['Uiiii!', '3, 2, 1!'],
    basket: ['Gefunden!', 'Eiersuche!'],
    eggred: ['Rotes Ei!', 'Kuller!'],
    egggold: ['Goldei!', 'Glänzt!'],
    eggblue: ['Blaues Ei!', 'Wackel!'],
    tulip: ['Duftet!', 'Hatschi!'],
    bigegg: ['Piep piep!', 'Geschlüpft!'],
    mug: ['Kaffee!', 'Heiß!'],
    cactus: ['Autsch!', 'Ich blühe!'],
    laptop: ['Klick klack!', 'Nicht drücken!', 'Kompiliert!'],
  },
  sneeze: ['Ha... ha...', 'Hatschi!'],
  bang: 'BUMM!',
  givesOut: 'Uff!',
}

const ENGLISH: Words = {
  his: {
    weihnachten: { hat: ['My hat!', 'Whee!'], face: ['Ho ho ho!', 'Merry Xmas!', 'Hee hee!'], belly: ['Full of cookies!', 'That tickles!'], arm: ['Hello!', 'High five!'], feet: ['Jingle bells!', 'Cold feet!'] },
    silvester: { hat: ['Party hat!', 'Whoops!'], face: ['Happy New Year!', 'Cheers!', 'Hee hee!'], belly: ['Full of snacks!', 'That tickles!'], arm: ['Hello!', 'High five!'], feet: ['Confetti!', "Let's dance!"] },
    ostern: { hat: ['My ears!', 'Listen!'], face: ['Happy Easter!', 'Sniff sniff!', 'Hee hee!'], belly: ['Full of choc!', 'That tickles!'], arm: ['Hello!', 'High five!'], feet: ['Hippity hop!', 'Hop!'] },
    ohne: { hat: ['Huh?', 'Head pats!'], face: ['Hee hee!', 'Hey you!', 'Heh heh!'], belly: ['That tickles!', 'Hahaha!'], arm: ['Hello!', 'High five!'], feet: ['Tap dance!', 'Hop!'] },
  },
  theirs: {
    weihnachten: [
      ['Elf at work!', 'Pointy hat!', 'All wrapped!'],
      ['Snort!', 'My antlers!', 'Jingle!'],
      ['Brrr!', 'Top hat!', 'Snowball!'],
      ['Crunchy!', 'Nice bow!', 'Candy cane!'],
      ['Hallelujah!', 'My halo!', 'Little star!'],
    ],
    silvester: [
      ['Woohoo!', 'Party hat!', 'Toot toot!'],
      ['Oink!', 'My ears!', 'Lucky clover!'],
      ['Good luck!', 'Sooty!', 'My ladder!'],
      ['Cheers!', 'Fancy!', 'Clink!'],
      ['Lucky me!', 'Four leaves!', 'Ka-ching!'],
    ],
    ostern: [
      ['Munch munch!', 'My ears!', 'Carrot!'],
      ['Cheep!', 'Fluff!', 'Crack!'],
      ['Baa!', 'So fluffy!', 'A flower!'],
      ['Creepy crawly!', 'Feelers!', 'A leaf!'],
      ["I'm an egg!", 'So smooth!', 'Paint me!'],
    ],
    ohne: [
      ['Count me in!', 'My cap!', 'Scribble!'],
      ['Chop chop!', 'Hard hat on!', 'Tighten!'],
      ['Reading!', 'Blue beanie!', 'Next page!'],
      ['Found you!', 'Pompom!', 'Zoom in!'],
      ['La la la!', 'Music!', 'Slurp!'],
    ],
  },
  things: {
    gift: ['Surprise!', 'For you!', 'One more!'],
    tree: ['O Xmas tree!', 'Sparkle!'],
    star: ['Twinkle!', 'Make a wish!'],
    small: ["Don't shake!", 'Boing!'],
    bottle: ['Pop!', 'Cheers!'],
    rocket: ['Wheee!', '3, 2, 1!'],
    basket: ['Found it!', 'Egg hunt!'],
    eggred: ['Red egg!', 'Roll!'],
    egggold: ['Golden egg!', 'Shiny!'],
    eggblue: ['Blue egg!', 'Wobble!'],
    tulip: ['Smells nice!', 'Achoo!'],
    bigegg: ['Cheep cheep!', 'Hatched!'],
    mug: ['Coffee!', 'Hot!'],
    cactus: ['Ouch!', "I'm in bloom!"],
    laptop: ['Click clack!', "Don't press!", 'It compiled!'],
  },
  sneeze: ['Ah... ah...', 'Achoo!'],
  bang: 'BOOM!',
  givesOut: 'Oof!',
}
export const WORDS: Readonly<Record<Language, Words>> = { deutsch: DEUTSCH, english: ENGLISH }

/** The language for a computer that is set to this one, such as `de-AT`: German for every kind of German, and English for all others. */
export const languageFor = (locale: string): Language => (/^de(?![a-z])/i.test(locale) ? 'deutsch' : 'english')
/** What this computer is set to. */
export const ownLanguage = (): Language => languageFor(typeof Intl === 'undefined' ? '' : new Intl.DateTimeFormat().resolvedOptions().locale)
