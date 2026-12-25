/** The server checks the same limits again. */
export const SET_LIMITS = { characters: 3000, sentences: 40, sentence: 400, title: 120 };
/** A longer sentence is hard to repeat in one breath, so it is cut at a comma. */
const COMFORTABLE = 240;
const ABBREVIATION = /(?:\b(?:Mr|Mrs|Ms|Dr|Prof|St|Jr|Sr|vs|etc|No)|\be\.g|\bi\.e|\b[A-HJ-Z])\.$/;
const END = /[.!?…]+["'”’)\]]*\s+(?=["'“‘([]?[A-Z0-9])/g;

/** Every line and every sentence becomes one item to listen to and repeat. */
export function splitSentences(text: string): string[] {
    const result: string[] = [];
    for (const line of text.split(/\r?\n/)) {
        const clean = line.replace(/\s+/g, ' ').trim();
        let from = 0;
        for (const match of clean.matchAll(END)) {
            const end = match.index + match[0].length, sentence = clean.slice(from, end).trim();
            if (ABBREVIATION.test(sentence)) continue;
            result.push(...shorten(sentence)); from = end;
        }
        if (from < clean.length) result.push(...shorten(clean.slice(from)));
    }
    return result;
}
function shorten(sentence: string): string[] {
    if (sentence.length <= COMFORTABLE) return [sentence];
    const middle = sentence.length / 2;
    const nearest = (pattern: RegExp) => [...sentence.matchAll(pattern)].map(match => match.index + 1).sort((a, b) => Math.abs(a - middle) - Math.abs(b - middle))[0];
    const cut = nearest(/[,;:] /g) ?? (sentence.length > SET_LIMITS.sentence ? nearest(/\S /g) ?? Math.floor(middle) : undefined);
    return cut === undefined ? [sentence] : [...shorten(sentence.slice(0, cut).trim()), ...shorten(sentence.slice(cut).trim())];
}
