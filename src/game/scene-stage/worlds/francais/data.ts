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
    | { k: 'parse'; words: string[]; ask?: [number, number]; marks: { a: number; b: number; label: string }[] }
    | { k: 'pairs'; left: string[]; right: string[]; to: number[] }
    | { k: 'steps'; items: Card[]; order: number[] }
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
  'francais.accords.104': { k: 'tf', pic: [P('apple', { x: -1.6, s: 1.0 }), P('table', { x: 1.2, s: 1.1 })], say: 'des pommes', right: false, count: true, ans: 'Faux' },
  'francais.accords.105': { k: 'words', words: ['Les', 'chats', 'noirs', 'dorment'], mode: 'endS', ans: '3' },
  'francais.accords.106': { k: 'choose', pic: [P('car', { n: 4, s: 1.15 })], opts: ['des voiture', 'des voitures', 'un voitures'], right: 1, count: true, ans: 'des voitures' },
  'francais.accords.107': { k: 'tf', pic: [P('bird', { n: 3, s: 1.3 })], say: 'les oiseaux', right: true, count: true, ans: 'Vrai' },
  'francais.accords.108': { k: 'choose', pic: [P('house', { s: 1.9 })], opts: ['un petit maison', 'une petit maison', 'une petite maison'], right: 2, focus: 0, ans: 'une petite maison' },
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
  // grade 5 and 6: agreements, tenses, meaning, reading, grammar, conjugation, lexicon, inference
  'francais.participe.501': { k: 'choose', pic: [P('girl', { x: -1.6, s: 1.1 }), P('girl', { x: 0, s: 1.1 }), P('house', { x: 2.6, s: 1.2 })], opts: ['arrivées', 'arrivé', 'arrivés'], right: 0, stem: 'Les filles sont … à la maison.', ans: 'arrivées' },
  'francais.participe.502': { k: 'tf', pic: [P('girl', { x: -1.6, s: 1.1 }), P('girl', { x: 0, s: 1.1 }), P('house', { x: 2.6, s: 1.2 })], say: 'Mes sœurs sont parties au chalet.', right: true, ans: 'Vrai' },
  'francais.participe.503': { k: 'choose', pic: [P('table', { s: 1.3 }), P('apple', { x: -0.6, y: 0.6, s: 0.7 }), P('pear', { x: 0.2, y: 0.6, s: 0.6 }), P('boy', { x: 2.6, s: 1.1 })], opts: ['Ils ont mangés des fruits.', 'Ils ont mangé des fruits.', 'Ils sont mangé des fruits.'], right: 1, ans: 'Ils ont mangé des fruits.' },
  'francais.participe.504': { k: 'choose', pic: [P('girl', { x: -2.0, s: 1.1 }), P('basket', { x: 0, s: 0.9 }), P('apple', { x: 2.0, n: 2, s: 0.8 })], opts: ['cueilli', 'cueillis', 'cueillies'], right: 2, stem: 'Les pommes que Léa a … sont très sucrées.', ans: 'cueillies' },
  'francais.participe.505': { k: 'build', pic: [P('flower', { x: -1.2, s: 1.0 }), P('flower', { x: 1.2, s: 1.0 })], tiles: ['sont', 'jolies', 'j’ai', 'achetées', 'Les', 'que', 'fleurs'], answer: ['Les', 'fleurs', 'que', 'j’ai', 'achetées', 'sont', 'jolies'], sentence: true, ans: 'Les fleurs que j’ai achetées sont jolies.' },
  'francais.participe.506': { k: 'choose', pic: [P('girl', { x: -1.2, s: 1.1 }), P('girl', { x: 1.2, s: 1.1 })], opts: ['Elles se sont lavées les mains.', 'Elles se sont lavé les mains.', 'Elles se sont lavés les mains.'], right: 1, ans: 'Elles se sont lavé les mains.' },
  'francais.temps.501': { k: 'choose', pic: [P('boy', { x: -1.4, s: 0.85 }), P('dog', { x: 0.8, s: 1.0 })], opts: ['jouerai', 'joue', 'jouais'], right: 2, stem: 'Quand j’étais petit, je … toujours avec mon chien.', ans: 'jouais' },
  'francais.temps.502': { k: 'choose', pic: [P('girl', { x: -1.2, s: 1.1 }), P('bag', { x: 1.0, s: 1.2 })], opts: ['préparait', 'a préparé', 'préparera'], right: 2, stem: 'Demain, Inès … son sac pour la sortie.', ans: 'préparera' },
  'francais.temps.503': { k: 'pairs', left: ['Nous chantions', 'Nous chanterons', 'Nous avons chanté'], right: ['futur', 'passé composé', 'imparfait'], to: [2, 0, 1], ans: 'imparfait, futur, passé composé' },
  'francais.temps.504': { k: 'tf', pic: [P('pizza', { s: 1.5 })], say: 'Je mangerais une pizza', right: false, ans: 'Faux' },
  'francais.temps.505': { k: 'choose', pic: [P('bird', { x: -2.0, s: 1.3 }), P('mountain', { x: 1.4, s: 1.6 })], opts: ['volerai', 'volais', 'volerais'], right: 2, stem: 'Si j’avais des ailes, je … jusqu’au sommet de la montagne.', ans: 'volerais' },
  'francais.temps.506': { k: 'choose', pic: [P('rainCloud', { x: -2.0, s: 1.3 }), P('door', { x: 1.4, s: 1.4 })], opts: ['claquait', 'a claqué', 'claquera'], right: 1, stem: 'Le ciel était gris quand, soudain, la porte … .', ans: 'a claqué' },
  'francais.sens.501': { k: 'choose', pic: [P('book', { x: -2.4, s: 1.5 }), P('again', { x: 0, s: 1.5 }), P('book', { x: 2.4, s: 1.5, ry: 0.5 })], opts: ['le contraire', 'de nouveau', 'avant'], right: 1, ans: 'de nouveau' },
  'francais.sens.502': { k: 'choose', pic: [P('girl', { x: -1.6, s: 1.1 }), P('boy', { x: 0, s: 1.1 }), P('tree', { x: 2.4, s: 1.2 })], opts: ['est', 'et', 'es'], right: 1, stem: 'Ma sœur … mon frère jouent au jardin.', ans: 'et' },
  'francais.sens.503': { k: 'choose', pic: [P('girl', { s: 1.4 }), P('star', { x: 2.0, s: 1.0 })], opts: ['danser', 'danseur', 'dansant'], right: 1, ans: 'danseur' },
  'francais.sens.504': { k: 'choose', pic: [P('stone', { x: -1.6, s: 1.5 }), P('heart', { x: 1.6, s: 1.4 })], opts: ['Cette pierre est très lourde.', 'Il a un cœur de pierre.', 'Elle lance une pierre dans l’eau.'], right: 1, ans: 'Il a un cœur de pierre.' },
  'francais.sens.505': { k: 'pairs', left: ['in-', 'im-', 'il-'], right: ['possible', 'lisible', 'utile'], to: [2, 0, 1], ans: 'inutile, impossible, illisible' },
  'francais.sens.506': { k: 'choose', pic: [P('girl', { x: -1.4, s: 1.1 }), P('boy', { x: 1.4, s: 1.1 })], opts: ['Ça sœur m’a dit que sa va bien.', 'Ça sœur m’a dit que ça va bien.', 'Sa sœur m’a dit que ça va bien.'], right: 2, ans: 'Sa sœur m’a dit que ça va bien.' },
  'francais.lecture.501': { k: 'choose', pic: [P('snowman', { x: -2.0, s: 1.3 }), P('house', { x: 0.6, s: 1.2 }), P('boots', { x: 2.8, s: 1.1 })], opts: ['Il va à la plage.', 'Il a neigé pendant la nuit.', 'C’est un jour d’été.'], right: 1, ans: 'Il a neigé pendant la nuit.' },
  'francais.lecture.502': { k: 'choose', pic: [P('hive', { x: -1.8, s: 1.5 }), P('bee', { x: 0.6, s: 1.1 }), P('bee', { x: 1.8, s: 1.1 }), P('bee', { x: 3.0, s: 1.1 })], opts: ['Le miel est très sucré.', 'Les petits mangent du nectar.', 'Les abeilles travaillent ensemble dans la ruche.'], right: 2, ans: 'Les abeilles travaillent ensemble dans la ruche.' },
  'francais.lecture.503': { k: 'choose', pic: [P('house', { x: -0.4, s: 1.6 }), P('rainCloud', { x: 2.6, s: 1.2 })], opts: ['joyeuse', 'bruyante', 'inquiétante'], right: 2, ans: 'inquiétante' },
  'francais.lecture.504': { k: 'tf', pic: [P('girl', { x: -1.0, s: 1.2 }), P('rainCloud', { x: 1.8, s: 1.3 })], say: 'Il pleut à la sortie de l’école.', right: true, ans: 'Vrai' },
  'francais.lecture.505': { k: 'choose', pic: [P('boy', { x: -2.0, s: 1.1 }), P('bus', { x: 1.2, s: 1.2 })], opts: ['Il est fatigué d’avoir couru.', 'Il est content de marcher.', 'Il est déçu de voir le bus passer.'], right: 2, ans: 'Il est déçu de voir le bus passer.' },
  'francais.lecture.506': { k: 'steps', items: [C('lamp', 'Elle éteint la lumière.'), C('windowM', 'Elle ferme la fenêtre.'), C('bag', 'Elle prend son sac.'), C('book', 'Elle range ses livres.')], order: [3, 1, 2, 0], ans: 'livres, fenêtre, sac, lumière' },
  'francais.grammaire.601': { k: 'parse', words: ['Le', 'chat', 'mange', 'la', 'souris'], ask: [3, 4], marks: [{ a: 3, b: 4, label: 'complément direct' }], ans: 'complément direct' },
  'francais.grammaire.602': { k: 'parse', words: ['Quand', 'la', 'cloche', 'sonne,', 'les', 'élèves', 'rangent', 'leurs', 'affaires'], marks: [{ a: 0, b: 3, label: '1' }, { a: 4, b: 8, label: '2' }], ans: 'deux' },
  'francais.grammaire.603': { k: 'parse', words: ['Mon', 'voisin', 'joue', 'du', 'violon', 'le', 'soir'], ask: [5, 6], marks: [{ a: 5, b: 6, label: 'complément de phrase' }], ans: 'Vrai' },
  'francais.grammaire.604': { k: 'choose', pic: [P('girl', { x: -2.4, s: 1.0 }), P('boy', { x: -0.6, s: 1.0 }), P('ball', { x: 1.0, s: 0.8 }), P('tree', { x: 2.8, s: 1.2 })], opts: ['Les enfants jouent aux billes.', 'Les enfants jouent joyeusement.', 'Les enfants jouent dans la cour.'], right: 2, ans: 'Les enfants jouent dans la cour.' },
  'francais.grammaire.605': { k: 'parse', words: ['Elle', 'chante', 'une', 'chanson', 'très', 'douce'], ask: [4, 4], marks: [{ a: 4, b: 4, label: 'adverbe' }], ans: 'adverbe' },
  'francais.grammaire.606': { k: 'pairs', left: ['Hier', 'une lettre', 'à Paul'], right: ['complément direct', 'complément indirect', 'complément de temps'], to: [2, 0, 1], ans: 'Hier : complément de temps, une lettre : complément direct, à Paul : complément indirect' },
  'francais.conjugaison.601': { k: 'choose', pic: [P('papa', { x: -1.8, s: 1.1 }), P('girl', { x: 0.2, s: 0.9 }), P('pencil', { x: 2.2, s: 1.3 })], opts: ['Il écrit sa réponse.', 'Écris ta réponse.', 'Tu écrivais ta réponse.'], right: 1, ans: 'Écris ta réponse.' },
  'francais.conjugaison.602': { k: 'choose', pic: [P('boy', { x: -1.8, s: 1.0 }), P('door', { x: 0.2, s: 1.3 }), P('clock', { x: 2.4, s: 1.3 })], opts: ['aurait', 'avait', 'aura'], right: 1, stem: 'Quand je suis arrivé, le film … déjà commencé.', ans: 'avait' },
  'francais.conjugaison.603': { k: 'choose', pic: [P('boy', { x: -2.0, s: 1.0 }), P('book', { x: 0, s: 1.6 }), P('pencil', { x: 1.8, s: 1.3 }), P('lamp', { x: 3.2, s: 1.0 })], opts: ['apprends', 'apprendras', 'apprennes'], right: 2, stem: 'Il faut que tu … ta leçon ce soir.', ans: 'apprennes' },
  'francais.conjugaison.604': { k: 'choose', pic: [P('crown', { x: -1.6, s: 1.5 }), P('door', { x: 1.6, s: 1.5 })], opts: ['imparfait', 'passé composé', 'passé simple'], right: 2, ans: 'passé simple' },
  'francais.conjugaison.605': { k: 'build', pic: [P('girl', { x: -1.6, s: 1.0 }), P('boy', { x: 0, s: 1.0 }), P('ball', { x: 1.6, s: 0.9 })], tiles: ['jouerions', 'Si', 'au', 'nous', 'venais,', 'ballon', 'tu'], answer: ['Si', 'tu', 'venais,', 'nous', 'jouerions', 'au', 'ballon'], sentence: true, ans: 'Si tu venais, nous jouerions au ballon.' },
  'francais.conjugaison.606': { k: 'choose', pic: [P('girl', { x: -2.4, s: 1.0 }), P('girl', { x: -0.8, s: 1.0 }), P('house', { x: 1.4, s: 1.1 }), P('tree', { x: 3.2, s: 1.1 })], opts: ['arrive', 'arrives', 'arrivent'], right: 2, stem: 'Les enfants de la voisine qui habite près du parc … toujours en retard.', ans: 'arrivent' },
  'francais.lexique.601': { k: 'choose', pic: [P('globe', { s: 1.5 })], opts: ['terrible', 'tirer', 'atterrir'], right: 2, ans: 'atterrir' },
  'francais.lexique.602': { k: 'choose', pic: [P('shield', { x: -1.2, s: 1.4 }), P('crown', { x: 1.4, s: 1.3 })], opts: ['peureux', 'prudent', 'vaillant'], right: 2, ans: 'vaillant' },
  'francais.lexique.603': { k: 'choose', pic: [P('heart', { s: 1.7 })], opts: ['être malade', 'avoir mal à la main', 'être généreux'], right: 2, ans: 'être généreux' },
  'francais.lexique.604': { k: 'choose', pic: [P('rainCloud', { x: -1.2, s: 1.5 }), P('clock', { x: 1.8, s: 1.2 })], opts: ['éminent', 'imminent', 'prochain'], right: 1, stem: 'Un orage … approche : il va éclater d’une minute à l’autre.', ans: 'imminent' },
  'francais.lexique.605': { k: 'pairs', left: ['Tomber des nues', 'Passer du coq à l’âne', 'Poser un lapin'], right: ['Changer de sujet sans transition', 'Ne pas venir à un rendez-vous', 'Être très surpris'], to: [2, 0, 1], ans: 'Tomber des nues : être très surpris' },
  'francais.lexique.606': { k: 'choose', pic: [P('lamp', { s: 1.5 })], opts: ['raisonner', 'déraisonnable', 'raisonnement'], right: 1, cut: ['dé', 'raison', 'able'], ans: 'déraisonnable' },
  'francais.inference.601': { k: 'choose', pic: [P('girl', { x: -1.8, s: 1.1 }), P('book', { x: 0, s: 1.4 }), P('lamp', { x: 1.6, s: 1.0 }), P('clock', { x: 3.0, s: 1.0 })], opts: ['Elle déteste lire.', 'Elle a passé un bon moment à lire.', 'Elle est fâchée d’être en retard.'], right: 1, ans: 'Elle a passé un bon moment à lire.' },
  'francais.inference.602': { k: 'choose', pic: [P('flower', { x: -1.8, s: 1.1 }), P('table', { x: 0.2, s: 1.0 }), P('globe', { x: 2.6, s: 1.0 })], opts: ['Les familles jettent trop de pots.', 'Réutiliser les objets est un bon geste pour la planète.', 'Il faut acheter des étagères.'], right: 1, ans: 'Réutiliser les objets est un bon geste pour la planète.' },
  'francais.inference.603': { k: 'choose', pic: [P('house', { x: -0.6, s: 1.5 }), P('cloud', { x: 2.4, s: 1.3 })], opts: ['une question', 'un dialogue', 'une comparaison'], right: 2, ans: 'une comparaison' },
  'francais.inference.604': { k: 'tf', pic: [P('envelope', { n: 2, s: 1.6 })], say: 'Les lettres qu’ils ont écrit hier sont arrivées.', right: false, ans: 'Faux' },
  'francais.inference.605': { k: 'build', pic: [P('moon', { x: -1.2, s: 1.3 }), P('star', { x: 1.4, s: 1.2 })], tiles: ['apparaissent.', 'étoiles', 'Dès', 'les', 'tombe,', 'la', 'que', 'nuit'], answer: ['Dès', 'que', 'la', 'nuit', 'tombe,', 'les', 'étoiles', 'apparaissent.'], sentence: true, ans: 'Dès que la nuit tombe, les étoiles apparaissent.' },
  'francais.inference.606': { k: 'choose', pic: [P('boy', { x: -2.4, s: 1.0 }), P('ball', { x: -0.4, s: 0.9 }), P('boy', { x: 1.6, s: 1.0 })], opts: ['Il admire son ami.', 'Il se moque de son ami.', 'Il est fâché contre son ami.'], right: 0, ans: 'Il admire son ami.' },
  'francais.participe.507': { k: 'choose', pic: [P('boy', { x: -2.0, s: 1.0 }), P('book', { x: 0, n: 3, s: 1.3 })], opts: ['acheté', 'achetées', 'achetés'], right: 2, stem: 'Les livres que Paul a … sont lourds.', ans: 'achetés' },
  'francais.participe.508': { k: 'tf', pic: [P('girl', { x: -1.6, s: 1.1 }), P('star', { x: 1.2, s: 1.2 })], say: 'Les chansons que nous avons chanté plaisent à tous.', right: false, ans: 'Faux' },
  'francais.temps.507': { k: 'choose', pic: [P('boy', { x: -1.6, s: 1.0 }), P('door', { x: 1.6, s: 1.3 })], opts: ['rangera', 'rangerait', 'a rangé'], right: 2, stem: 'Hier soir, mon frère … son vélo à la cave.', ans: 'a rangé' },
  'francais.temps.508': { k: 'choose', pic: [P('sun', { x: -1.8, s: 1.2 }), P('tree', { x: 1.6, s: 1.3 })], opts: ['irions', 'irons', 'allions'], right: 1, stem: 'Si la météo est bonne, nous … au parc demain.', ans: 'irons' },
  'francais.sens.507': { k: 'choose', pic: [P('boy', { x: -2.0, s: 1.0 }), P('girl', { x: 0, s: 1.0 }), P('house', { x: 2.6, s: 1.1 })], opts: ['son', 'sont', 'sons'], right: 1, stem: 'Mes amis … arrivés en retard.', ans: 'sont' },
  'francais.sens.508': { k: 'choose', pic: [P('girl', { x: -1.6, s: 1.1 }), P('book', { x: 1.0, n: 3, s: 1.2 })], opts: ['Il avale sa soupe chaude.', 'Le serpent avale une souris.', 'Elle avale tous les livres de la classe.'], right: 2, ans: 'Elle avale tous les livres de la classe.' },
  'francais.lecture.507': { k: 'choose', pic: [P('girl', { x: -2.0, s: 1.0 }), P('papa', { x: 1.6, s: 1.0 })], opts: ['Elle est en colère.', 'Elle s’ennuie.', 'Elle est triste de partir.'], right: 2, ans: 'Elle est triste de partir.' },
  'francais.lecture.508': { k: 'choose', pic: [P('cat', { x: -2.0, s: 1.1 }), P('windowM', { x: 0.4, s: 1.4 }), P('cup', { x: 2.2, s: 0.8 })], opts: ['Il espère le retour de son chat.', 'Il veut aérer sa chambre.', 'Il a oublié de fermer la fenêtre.'], right: 0, ans: 'Il espère le retour de son chat.' },
  'francais.grammaire.607': { k: 'parse', words: ['Le', 'petit', 'chien', 'dort'], ask: [1, 1], marks: [{ a: 1, b: 1, label: 'adjectif' }], ans: 'adjectif' },
  'francais.grammaire.608': { k: 'parse', words: ['Je', 'pense', 'que', 'tu', 'as', 'raison', 'parce', 'que', 'tu', 'as', 'bien', 'lu'], marks: [{ a: 0, b: 1, label: '1' }, { a: 2, b: 5, label: '2' }, { a: 6, b: 11, label: '3' }], ans: 'Vrai' },
  'francais.conjugaison.607': { k: 'choose', pic: [P('girl', { x: -1.8, s: 1.0 }), P('papa', { x: 0.2, s: 1.0 }), P('cup', { x: 2.2, s: 1.0 })], opts: ['Manges ta soupe !', 'Mange ta soupe !', 'Mangeons ta soupe !'], right: 1, ans: 'Mange ta soupe !' },
  'francais.conjugaison.608': { k: 'choose', pic: [P('ball', { x: -1.6, s: 1.0 }), P('clock', { x: 1.6, s: 1.3 })], opts: ['sommes', 'serons', 'soyons'], right: 2, stem: 'Il faut que nous … prêts à huit heures.', ans: 'soyons' },
  'francais.lexique.607': { k: 'choose', pic: [P('heart', { x: -1.6, s: 1.4 }), P('stone', { x: 1.6, s: 1.2 })], opts: ['prodigue', 'avare', 'riche'], right: 1, ans: 'avare' },
  'francais.lexique.608': { k: 'choose', pic: [P('bird', { s: 1.6 })], opts: ['chanteur', 'champ', 'enchanter'], right: 1, ans: 'champ' },
  'francais.inference.607': { k: 'choose', pic: [P('boy', { x: -1.8, s: 1.1 }), P('boy', { x: 0.6, s: 0.8 }), P('door', { x: 3.0, s: 1.3 })], opts: ['Il est ravi de la visite.', 'Il est agacé d’être dérangé.', 'Il a peur de son frère.'], right: 1, ans: 'Il est agacé d’être dérangé.' },
  'francais.inference.608': { k: 'choose', pic: [P('tree', { x: -2.2, s: 1.4 }), P('basket', { x: 0.2, s: 0.9 }), P('cup', { x: 2.2, s: 0.9 })], opts: ['Parce que les érables sont rares en hiver.', 'Parce que le sirop se fabrique en été.', 'Parce qu’il faut beaucoup de sève pour en faire peu.'], right: 2, ans: 'Parce qu’il faut beaucoup de sève pour en faire peu.' },
};
