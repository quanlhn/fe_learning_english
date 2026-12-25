export interface WordMatch { expected: string; heard: string; kind: 'match' | 'different' | 'missing'; }
export interface WordComparison { words: WordMatch[]; extra: string[]; matched: number; total: number; }
interface Token { value: string; word: number; }

const CONTRACTIONS: Record<string, string> = {
    "i'm": 'i am', im: 'i am', ive: 'i have', youre: 'you are', theyre: 'they are', "let's": 'let us', lets: 'let us',
    "can't": 'can not', cant: 'can not', cannot: 'can not', "won't": 'will not', wont: 'will not', "shan't": 'shall not',
    dont: 'do not', doesnt: 'does not', didnt: 'did not', isnt: 'is not', arent: 'are not', wasnt: 'was not', werent: 'were not', "ain't": 'is not',
    gonna: 'going to', wanna: 'want to', gotta: 'got to', "o'clock": 'oclock', ok: 'okay', mr: 'mister', dr: 'doctor',
};
/** A listener cannot tell these apart, so hearing one for the other says nothing about pronunciation. */
const SOUND_ALIKE = ['there their', 'to too two', 'know no', 'right write', 'hear here', 'by buy bye', 'sea see', 'week weak', 'hour our', 'meet meat', 'for four', 'eight ate', 'one won',
    'son sun', 'new knew', 'whole hole', 'wait weight', 'wear where', 'weather whether', 'your you\'re', 'its it\'s', 'break brake', 'piece peace', 'mail male', 'road rode', 'through threw', 'way weigh', 'would wood'];
const ALIKE = new Map(SOUND_ALIKE.flatMap(group => group.split(' ').map(word => [word, group.split(' ')[0]] as const)));
const ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ');
const TENS = '  twenty thirty forty fifty sixty seventy eighty ninety'.split(' ');
const ORDINALS: Record<string, string> = { one: 'first', two: 'second', three: 'third', five: 'fifth', eight: 'eighth', nine: 'ninth', twelve: 'twelfth' };

function number(value: number): string {
    if (value < 20) return ONES[value];
    if (value < 100) return TENS[Math.floor(value / 10)] + (value % 10 ? ' ' + ONES[value % 10] : '');
    if (value >= 1100 && value < 2000 || value >= 2010 && value < 2100) {
        const rest = value % 100;
        return number(Math.floor(value / 100)) + ' ' + (!rest ? 'hundred' : rest < 10 ? 'oh ' + ONES[rest] : number(rest));
    }
    if (value < 1000) return ONES[Math.floor(value / 100)] + ' hundred' + (value % 100 ? ' ' + number(value % 100) : '');
    return number(Math.floor(value / 1000)) + ' thousand' + (value % 1000 ? ' ' + number(value % 1000) : '');
}
function ordinal(value: number): string {
    const words = number(value).split(' '), last = words.pop()!;
    return [...words, ORDINALS[last] || (last.endsWith('y') ? last.slice(0, -1) + 'ieth' : last + 'th')].join(' ');
}
/** British and American spelling count as the same word. */
function spelling(word: string): string {
    if (word.length < 5) return word === 'grey' ? 'gray' : word;
    return word.replace(/our(?=$|s$|ed$|ing$|ite|able|ful|hood)/, (match, at) => at > 1 ? 'or' : match).replace(/is(e|ed|es|er|ing|ation|ations)$/, 'iz$1').replace(/ys(e|ed|es|ing)$/, 'yz$1')
        .replace(/^(cent|theat|met|lit)re(s?)$/, '$1er$2').replace(/^programme(s?)$/, 'program$1').replace(/^(trave|cance|mode|labe)ll/, '$1l');
}
function expand(raw: string, sound: boolean): string[] {
    let text = raw.toLowerCase().replace(/[’‘`]/g, "'").replace(/\s*%/, ' percent').replace(/^\W*[$£€](\d[\d,.]*)/, (_, value) => `${value} ${raw.includes('£') ? 'pounds' : raw.includes('€') ? 'euros' : 'dollars'}`);
    text = text.replace(/(\d),(?=\d{3}\b)/g, '$1').replace(/\b(\d{1,2}):(\d{2})\b/g, (_, hour, minute) => number(+hour) + (minute === '00' ? ' oclock' : +minute < 10 ? ' oh ' + ONES[+minute] : ' ' + number(+minute)));
    text = text.replace(/(\d+)\.(\d+)/g, (_, whole, part) => `${whole} point ${[...part].map(digit => ONES[+digit]).join(' ')}`).replace(/\b(\d{1,4})(?:st|nd|rd|th)\b/g, (_, value) => ordinal(+value)).replace(/\b\d{1,6}\b/g, value => number(+value));
    text = text.replace(/\b([ap])\.m\b\.?/g, '$1m').replace(/&/g, ' and ');
    return text.split(/[^\p{L}\p{N}']+/u).flatMap(part => {
        const word = part.replace(/^'+|'+$/g, '');
        if (!word) return [];
        const same = sound && ALIKE.get(word);
        if (same) return [same];
        const full = CONTRACTIONS[word] || word.replace(/n't$/, ' not').replace(/'re$/, ' are').replace(/'ve$/, ' have').replace(/'ll$/, ' will').replace(/'d$/, ' would')
            .replace(/^(it|he|she|that|this|what|who|where|there|here|how|when|everything|everyone|something)'s$/, '$1 is');
        return full.split(' ').map(item => spelling(item.replace(/'/g, '')));
    });
}
function tokens(text: string, sound: boolean): { words: string[]; list: Token[] } {
    const words = text.trim().split(/\s+/).filter(word => /[\p{L}\p{N}]/u.test(word));
    return { words, list: words.flatMap((word, index) => expand(word, sound).map(value => ({ value, word: index }))) };
}
function letters(a: string, b: string): number {
    let row = Array.from({ length: b.length + 1 }, (_, index) => index);
    for (let i = 1; i <= a.length; i++) {
        const next = [i];
        for (let j = 1; j <= b.length; j++) next[j] = Math.min(next[j - 1] + 1, row[j] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        row = next;
    }
    return row[b.length] / Math.max(a.length, b.length, 1);
}
/**
 * Aligns what was written or heard with the sentence, ignoring case, punctuation, number format, contractions and British or American spelling.
 * With `sound`, words that are pronounced the same also count as equal.
 */
export function compareWords(expected: string, heard: string, sound = false): WordComparison {
    const a = tokens(expected, sound), b = tokens(heard, sound), rows = a.list.length, columns = b.list.length;
    const cost: number[][] = Array.from({ length: rows + 1 }, (_, i) => Array.from({ length: columns + 1 }, (__, j) => i ? j ? 0 : i : j));
    // A similar word is a better partner than an unrelated neighbour.
    const pair = (i: number, j: number) => a.list[i].value === b.list[j].value ? 0 : 0.7 + 0.8 * letters(a.list[i].value, b.list[j].value);
    for (let i = 1; i <= rows; i++) for (let j = 1; j <= columns; j++) cost[i][j] = Math.min(cost[i - 1][j - 1] + pair(i - 1, j - 1), cost[i - 1][j] + 1, cost[i][j - 1] + 1);
    const right = a.words.map(() => 0), partners = a.words.map(() => new Set<number>()), used = new Set<number>();
    for (let i = rows, j = columns; i > 0 || j > 0;) {
        if (i && j && Math.abs(cost[i][j] - cost[i - 1][j - 1] - pair(i - 1, j - 1)) < 1e-9) {
            const word = a.list[i - 1].word;
            if (a.list[i - 1].value === b.list[j - 1].value) right[word]++;
            partners[word].add(b.list[j - 1].word); used.add(b.list[j - 1].word); i--; j--;
        } else if (i && Math.abs(cost[i][j] - cost[i - 1][j] - 1) < 1e-9) i--; else j--;
    }
    const sizes = a.words.map((_, index) => a.list.filter(token => token.word === index).length);
    const words = a.words.map((word, index): WordMatch => {
        const heardWords = [...partners[index]].sort((x, y) => x - y).map(item => b.words[item].replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}%]+$/gu, '')).join(' ');
        return { expected: word, heard: heardWords, kind: right[index] === sizes[index] ? 'match' : heardWords ? 'different' : 'missing' };
    });
    return { words, extra: b.words.filter((_, index) => !used.has(index)), matched: words.filter(word => word.kind === 'match').length, total: words.length };
}
/** Recognisers return several guesses; the one closest to the sentence is the fairest to the learner. */
export function closest(expected: string, guesses: string[]): WordComparison {
    return guesses.map(guess => compareWords(expected, guess, true)).reduce((best, next) => next.matched > best.matched || next.matched === best.matched && next.extra.length < best.extra.length ? next : best);
}
