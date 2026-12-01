// The picture of every francais question: what to draw (models, words, tiles) and what the reveal does. One entry per question id, written from
// the picture brief (C:/nx/curric/francais-picture-brief.md) and checked against the seed by scripts/qa/francais-check.mjs (words, choices, answers).
// `ans` is the answer as the child reads it: it is drawn only at the reveal.
export type Place = { m: string; n?: number; x?: number; y?: number; z?: number; s?: number; ry?: number; id?: string };
export type Card = { m: string; w: string; syl?: string[] };
type Base = { ans: string };
export type LangScene = Base &
  (
    | { k: 'letterAt'; m: string; word: string; at: 'first' | 'last'; opts: string[]; right: number }
    | { k: 'spellCount'; m: string; word: string }
    | { k: 'cards'; ref?: Card; cards: Card[]; right: number; mark?: string; odd?: boolean }
    | { k: 'choose'; pic: Place[]; opts: string[]; right: number; stem?: string; count?: boolean; focus?: number; move?: 'hop' | 'down'; cut?: string[] }
    | { k: 'tf'; pic: Place[]; say: string; right: boolean; count?: boolean; focus?: number }
    | { k: 'syllCount'; m: string; word: string; syl: string[]; style: 'drums' | 'stones' | 'pads' }
    | { k: 'build'; pic?: Place[]; tiles: string[]; answer: string[]; stone?: boolean; items?: Card[]; sentence?: boolean }
    | { k: 'words'; words: string[]; mode: 'endS' | 'count'; pic?: Place[] }
    | { k: 'families'; cards: Card[]; baskets: string[]; to: number[] }
    | { k: 'opp'; rows: { m: string; l: string; r: string }[]; order: number[] }
    | { k: 'lines'; groups: number[]; m: string }
    | { k: 'stacks'; n: number; per: number; m: string }
  );

const P = (m: string, o: Partial<Place> = {}): Place => ({ m, ...o });
const C = (m: string, w: string, syl?: string[]): Card => ({ m, w, ...(syl ? { syl } : {}) });

export const SCENES: Record<string, LangScene> = {
  // grade 1 letters and sounds
  'francais.lettres.101': { k: 'letterAt', m: 'moon', word: 'lune', at: 'first', opts: ['m', 'l', 'n'], right: 1, ans: 'l' },
  'francais.lettres.102': { k: 'letterAt', m: 'ball', word: 'ballon', at: 'last', opts: ['o', 'n', 'l'], right: 1, ans: 'n' },
  'francais.lettres.103': { k: 'cards', ref: C('wolf', 'loup'), cards: [C('moon', 'lune'), C('apple', 'pomme'), C('cabbage', 'chou')], right: 2, mark: 'ou', ans: 'chou' },
  'francais.lettres.104': { k: 'spellCount', m: 'rabbit', word: 'lapin', ans: '5' },
  'francais.lettres.105': { k: 'build', tiles: ['d', 'f', 'h', 'b'], answer: ['b', 'd', 'f', 'h'], ans: 'b d f h' },
  'francais.lettres.106': { k: 'build', tiles: ['r', 's', 't', 'p'], answer: ['p', 'r', 's', 't'], ans: 'p r s t' },
  'francais.lettres.107': { k: 'letterAt', m: 'sun', word: 'soleil', at: 'last', opts: ['l', 'i', 'e'], right: 0, ans: 'l' },
  'francais.lettres.108': { k: 'spellCount', m: 'hippo', word: 'hippopotame', ans: '11' },
  'francais.lettres.109': { k: 'build', items: [C('lemon', 'citron'), C('pear', 'poire'), C('apricot', 'abricot'), C('banana', 'banane')], tiles: ['citron', 'poire', 'abricot', 'banane'], answer: ['abricot', 'banane', 'citron', 'poire'], ans: 'abricot, banane, citron, poire' },
  'francais.lettres.110': { k: 'build', items: [C('horse', 'cheval'), C('pig', 'cochon'), C('duck', 'canard'), C('cat', 'chat')], tiles: ['cheval', 'cochon', 'canard', 'chat'], answer: ['canard', 'chat', 'cheval', 'cochon'], ans: 'canard, chat, cheval, cochon' },
  // syllables
  'francais.syllabes.101': { k: 'syllCount', m: 'papa', word: 'papa', syl: ['pa', 'pa'], style: 'drums', ans: '2' },
  'francais.syllabes.102': { k: 'cards', cards: [C('trousers', 'pantalon', ['pan', 'ta', 'lon']), C('ball', 'ballon', ['bal', 'lon']), C('hat', 'chapeau', ['cha', 'peau'])], right: 0, ans: 'pantalon' },
  'francais.syllabes.103': { k: 'syllCount', m: 'chocolate', word: 'chocolat', syl: ['cho', 'co', 'lat'], style: 'stones', ans: '3' },
  'francais.syllabes.104': { k: 'choose', pic: [P('elephant', { s: 1.3 })], opts: ['él-é-phant', 'é-lé-phant', 'é-lép-hant'], right: 1, cut: ['é', 'lé', 'phant'], ans: 'é-lé-phant' },
  'francais.syllabes.105': { k: 'syllCount', m: 'computer', word: 'ordinateur', syl: ['or', 'di', 'na', 'teur'], style: 'stones', ans: '4' },
  'francais.syllabes.106': { k: 'syllCount', m: 'duck', word: 'canard', syl: ['ca', 'nard'], style: 'drums', ans: '2' },
  'francais.syllabes.107': { k: 'syllCount', m: 'snail', word: 'escargot', syl: ['es', 'car', 'got'], style: 'pads', ans: '3' },
  'francais.syllabes.108': { k: 'choose', pic: [P('kangaroo', { s: 1.1 })], opts: ['ka-ngou-rou', 'kang-ou-rou', 'kan-gou-rou'], right: 2, cut: ['kan', 'gou', 'rou'], ans: 'kan-gou-rou' },
  'francais.syllabes.109': { k: 'cards', ref: C('boat', 'bateau'), cards: [C('cake', 'gâteau'), C('ball', 'ballon'), C('rabbit', 'lapin')], right: 0, mark: 'eau', ans: 'gâteau' },
  'francais.syllabes.110': { k: 'syllCount', m: 'helicopter', word: 'hélicoptère', syl: ['hé', 'li', 'cop', 'tère'], style: 'pads', ans: '4' },
  // vocabulary
  'francais.vocabulaire.101': { k: 'cards', cards: [C('chair', 'chaise'), C('sock', 'chaussette'), C('apple', 'pomme')], right: 2, ans: 'pomme' },
  'francais.vocabulaire.102': { k: 'cards', cards: [C('coat', 'manteau'), C('duck', 'canard'), C('cake', 'gâteau')], right: 0, ans: 'manteau' },
  'francais.vocabulaire.103': { k: 'families', cards: [C('apple', 'pomme'), C('cat', 'chat'), C('dress', 'robe')], baskets: ['vêtement', 'fruit', 'animal'], to: [1, 2, 0], ans: 'pomme : fruit, chat : animal, robe : vêtement' },
  'francais.vocabulaire.104': { k: 'cards', cards: [C('pear', 'poire'), C('strawberry', 'fraise'), C('cherry', 'cerise'), C('carrot', 'carotte')], right: 3, odd: true, ans: 'carotte' },
  'francais.vocabulaire.105': { k: 'opp', rows: [{ m: 'tree', l: 'grand', r: 'petit' }, { m: 'cup', l: 'chaud', r: 'froid' }, { m: 'sun', l: 'jour', r: 'nuit' }, { m: 'shelf', l: 'haut', r: 'bas' }], order: [2, 3, 0, 1], ans: 'grand : petit, chaud : froid, jour : nuit, haut : bas' },
  'francais.vocabulaire.106': { k: 'choose', pic: [P('tree', { s: 1.5, x: -2 }), P('treeSmall', { x: 2.2, s: 1.3 })], opts: ['gros', 'haut', 'petit'], right: 2, focus: 1, ans: 'petit' },
  'francais.vocabulaire.107': { k: 'cards', cards: [C('pear', 'poire'), C('hammer', 'marteau'), C('saw', 'scie'), C('screwdriver', 'tournevis')], right: 0, odd: true, ans: 'poire' },
  'francais.vocabulaire.108': { k: 'choose', pic: [P('stairs', { s: 1.2 }), P('boy', { id: 'kid', x: -0.5, z: 0.2, s: 0.8 })], opts: ['grimper', 'descendre', 'marcher'], right: 1, focus: 1, move: 'down', ans: 'descendre' },
  'francais.vocabulaire.109': { k: 'choose', pic: [P('faceSmile', { x: -2.6 }), P('faceCry', { x: -0.9 }), P('faceAngry', { x: 0.8 }), P('girl', { x: 2.8, s: 1.1 })], opts: ['triste', 'fâché', 'joyeux'], right: 2, focus: 0, ans: 'joyeux' },
  'francais.vocabulaire.110': { k: 'opp', rows: [{ m: 'anvil', l: 'lourd', r: 'léger' }, { m: 'doorOpen', l: 'ouvert', r: 'fermé' }, { m: 'glass', l: 'plein', r: 'vide' }, { m: 'towel', l: 'sec', r: 'mouillé' }, { m: 'sunrise', l: 'tôt', r: 'tard' }], order: [2, 4, 0, 3, 1], ans: 'lourd : léger, ouvert : fermé, plein : vide, sec : mouillé, tôt : tard' },
  // words and spelling
  'francais.mots.101': { k: 'build', pic: [P('bed', { s: 1.1 })], tiles: ['i', 't', 'l'], answer: ['l', 'i', 't'], ans: 'lit' },
  'francais.mots.102': { k: 'build', pic: [P('bread', { s: 1.0 })], tiles: ['i', 'n', 'p', 'a'], answer: ['p', 'a', 'i', 'n'], ans: 'pain' },
  'francais.mots.103': { k: 'build', pic: [P('chocolate')], tiles: ['co', 'lat', 'cho'], answer: ['cho', 'co', 'lat'], stone: true, ans: 'chocolat' },
  'francais.mots.104': { k: 'choose', pic: [P('hat', { s: 1.4 })], opts: ['chapo', 'chapeau', 'chapaux'], right: 1, ans: 'chapeau' },
  'francais.mots.105': { k: 'build', pic: [P('computer', { s: 1.1 })], tiles: ['na', 'teur', 'or', 'di'], answer: ['or', 'di', 'na', 'teur'], stone: true, ans: 'ordinateur' },
  'francais.mots.106': { k: 'build', pic: [P('butterfly', { s: 1.3 })], tiles: ['pil', 'lon', 'pa'], answer: ['pa', 'pil', 'lon'], stone: true, ans: 'papillon' },
  'francais.mots.107': { k: 'choose', pic: [P('giraffe', { s: 0.95 })], opts: ['jirafe', 'giraffe', 'girafe'], right: 2, ans: 'girafe' },
  'francais.mots.108': { k: 'build', pic: [P('flower', { s: 1.2 })], tiles: ['e', 'u', 'r', 'f', 'l'], answer: ['f', 'l', 'e', 'u', 'r'], ans: 'fleur' },
  'francais.mots.109': { k: 'choose', pic: [P('elephant', { s: 1.3 })], opts: ['éléphant', 'éléfant', 'éléphent'], right: 0, ans: 'éléphant' },
  'francais.mots.110': { k: 'build', pic: [P('bird', { s: 1.5 })], tiles: ['e', 'a', 'u', 'o', 'i', 's'], answer: ['o', 'i', 's', 'e', 'a', 'u'], ans: 'oiseau' },
  // agreements
  'francais.accords.101': { k: 'choose', pic: [P('chair', { s: 1.4 })], opts: ['un', 'des', 'une'], right: 2, stem: 'chaise', ans: 'une' },
  'francais.accords.102': { k: 'choose', pic: [P('sun', { s: 1.2 })], opts: ['le', 'la', 'les'], right: 0, stem: 'soleil', ans: 'le' },
  'francais.accords.103': { k: 'choose', pic: [P('balloon', { n: 4, s: 1.3 })], opts: ['un ballon', 'des ballons', 'une ballons'], right: 1, count: true, ans: 'des ballons' },
  'francais.accords.104': { k: 'tf', pic: [P('apple', { s: 1.6 }), P('table', { s: 1.2 })], say: 'des pommes', right: false, count: true, ans: 'Faux' },
  'francais.accords.105': { k: 'words', words: ['Les', 'chats', 'noirs', 'dorment'], mode: 'endS', ans: '3' },
  'francais.accords.106': { k: 'choose', pic: [P('car', { n: 4, s: 1.15 })], opts: ['des voiture', 'des voitures', 'un voitures'], right: 1, count: true, ans: 'des voitures' },
  'francais.accords.107': { k: 'tf', pic: [P('bird', { n: 3, s: 1.3 })], say: 'les oiseaux', right: true, count: true, ans: 'Vrai' },
  'francais.accords.108': { k: 'choose', pic: [P('house', { s: 1.1 })], opts: ['un petit maison', 'une petit maison', 'une petite maison'], right: 2, focus: 0, ans: 'une petite maison' },
  'francais.accords.109': { k: 'choose', pic: [P('horse', { n: 3, s: 1.1 })], opts: ['des chevaux', 'des chevals', 'des cheval'], right: 0, count: true, ans: 'des chevaux' },
  'francais.accords.110': { k: 'words', words: ['Les', 'enfants', 'lisent', 'des', 'livres'], mode: 'endS', pic: [P('book', { n: 3, s: 1.4 })], ans: '4' },
  // sentences
  'francais.phrases.101': { k: 'build', pic: [P('cushion', { s: 1.5 }), P('catSleep', { s: 1.5, y: 0.2 })], tiles: ['chat', 'dort', 'Le'], answer: ['Le', 'chat', 'dort'], sentence: true, ans: 'Le chat dort.' },
  'francais.phrases.102': { k: 'choose', pic: [P('tree', { x: -2.4, s: 1.4 }), P('girl', { x: 0, s: 1.1 }), P('book', { x: 1.0, z: 0.6, s: 1.2 })], opts: ['l’arbre', 'la fille', 'le livre'], right: 1, focus: 1, ans: 'la fille' },
  'francais.phrases.103': { k: 'choose', pic: [P('dog', { x: -0.4, s: 1.3, id: 'dog' }), P('fence', { x: 1.6, s: 1.2 })], opts: ['blanc', 'clôture', 'saute'], right: 2, focus: 0, move: 'hop', ans: 'saute' },
  'francais.phrases.104': { k: 'build', pic: [P('dog', { s: 0.9 }), P('tree', { x: 2.4, s: 1.1 })], tiles: ['chien', 'joue', 'dehors', 'Le', 'petit'], answer: ['Le', 'petit', 'chien', 'joue', 'dehors'], sentence: true, ans: 'Le petit chien joue dehors.' },
  'francais.phrases.105': { k: 'choose', pic: [P('cat', { x: -2.4, s: 1.0 }), P('cat', { x: -0.6, s: 1.0 }), P('mouse', { x: 1.6, s: 1.4 }), P('flower', { x: 3.0, s: 0.9 })], opts: ['chassent', 'chasse', 'chasses'], right: 0, stem: 'Les deux chats … la souris.', ans: 'chassent' },
  'francais.phrases.106': { k: 'tf', pic: [P('boy', { x: -1.2, s: 1.1 }), P('apple', { x: 0.2, s: 1.0 }), P('tree', { x: 2.4, s: 1.3 })], say: 'c’est le jardin qui mange', right: false, focus: 0, ans: 'Faux' },
  'francais.phrases.107': { k: 'build', pic: [P('girl', { s: 1.2 }), P('door', { x: 2.8, s: 1.3 })], tiles: ['la', 'porte', 'Elle', 'ouvre'], answer: ['Elle', 'ouvre', 'la', 'porte'], sentence: true, ans: 'Elle ouvre la porte.' },
  'francais.phrases.108': { k: 'words', words: ['Le', 'petit', 'chat', 'dort', 'sur', 'le', 'canapé'], mode: 'count', pic: [P('sofa', { s: 1.2 }), P('catSleep', { s: 1.1, y: 0.42 })], ans: '7' },
  'francais.phrases.109': { k: 'choose', pic: [P('bird', { s: 1.4, x: -1.2 }), P('cloud', { x: 1.6, s: 1.3 })], opts: ['Le ciel vole dans l’oiseau.', 'L’oiseau vole dans le ciel.', 'L’oiseau nage dans le ciel.'], right: 1, ans: 'L’oiseau vole dans le ciel.' },
  'francais.phrases.110': { k: 'build', pic: [P('girl', { x: -1.4, s: 1.0 }), P('boy', { x: 1.4, s: 1.0 }), P('tree', { x: 3.4, s: 1.1 })], tiles: ['dans', 'le', 'jardin', 'Les', 'enfants', 'jouent'], answer: ['Les', 'enfants', 'jouent', 'dans', 'le', 'jardin'], sentence: true, ans: 'Les enfants jouent dans le jardin.' },
  // the dictation and the library (counting words and books)
  'francais.dictee.001': { k: 'lines', groups: [12, 6], m: 'pencil', ans: '18' },
  'francais.dictee.002': { k: 'lines', groups: [15, 8], m: 'pencil', ans: '23' },
  'francais.bibliotheque.001': { k: 'stacks', n: 6, per: 7, m: 'book', ans: '42' },
};
