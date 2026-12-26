import type { Season } from './season'

/** What everyone says when they are clicked. Each has words of their own, in every season. */
export type Place = Season | 'ohne'
/** Where on him the click was. */
export type Spot = 'hat' | 'face' | 'belly' | 'arm' | 'feet'

export const HIS: Readonly<Record<Place, Readonly<Record<Spot, readonly string[]>>>> = {
  weihnachten: { hat: ['Meine Mütze!', 'Hui!'], face: ['Ho ho ho!', 'Frohes Fest!', 'Hihi!'], belly: ['Voller Kekse!', 'Das kitzelt!'], arm: ['Hallo!', 'High five!'], feet: ['Jingle Bells!', 'Kalte Füße!'] },
  silvester: { hat: ['Partyhut!', 'Hoppla!'], face: ['Guten Rutsch!', 'Prost!', 'Hihi!'], belly: ['Voller Raclette!', 'Das kitzelt!'], arm: ['Hallo!', 'High five!'], feet: ['Konfetti!', 'Tanzen!'] },
  ostern: { hat: ['Meine Ohren!', 'Lausch!'], face: ['Frohe Ostern!', 'Schnupper!', 'Hihi!'], belly: ['Voller Schoki!', 'Das kitzelt!'], arm: ['Hallo!', 'High five!'], feet: ['Hoppel hoppel!', 'Hopp!'] },
  ohne: { hat: ['Nanu?', 'Kopfkraulen!'], face: ['Hihi!', 'Hallo du!', 'Hehe!'], belly: ['Das kitzelt!', 'Hahaha!'], arm: ['Hallo!', 'High five!'], feet: ['Steptanz!', 'Hopp!'] },
}

/** What each of the five who help him says, by where they were clicked: the face, what they wear, and what they hold. */
export const THEIRS: Readonly<Record<Place, readonly (readonly [face: string, hat: string, item: string])[]>> = {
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
}

/** What his things say. */
export const THINGS: Readonly<Record<string, readonly string[]>> = {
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
}
