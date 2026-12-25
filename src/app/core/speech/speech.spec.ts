import { NgZone } from '@angular/core';
import { SpeechWord } from '../../common/models/shadowing.model';
import { closest, compareWords } from './compare-words';
import { pronunciationTips } from './pronunciation-tips';
import { SET_LIMITS, splitSentences } from './split-sentences';
import { voiceShape } from './voice-analysis';
import { WordCheckFailure, WordCheckService } from './word-check.service';

describe('Splitting a text into sentences', () => {
    it('cuts at sentence ends and lines, not at abbreviations, initials or decimals', () => {
        expect(splitSentences('Dr. Lee paid $3.50 today. "Really?" She smiled!\nNew line without a stop')).toEqual(['Dr. Lee paid $3.50 today.', '"Really?"', 'She smiled!', 'New line without a stop']);
        expect(splitSentences('J. Smith came at 5 p.m. sharp. We left.')).toEqual(['J. Smith came at 5 p.m. sharp.', 'We left.']);
        expect(splitSentences('  \n\n ')).toEqual([]);
    });
    it('cuts a very long sentence so that no part is over the limit and no word is lost', () => {
        const long = Array.from({ length: 150 }, (_, index) => 'word' + index).join(' '), parts = splitSentences(long);
        expect(parts.every(part => part.length <= SET_LIMITS.sentence)).toBeTrue(); expect(parts.join(' ')).toBe(long);
    });
});
describe('Comparing words', () => {
    it('ignores case, punctuation, contractions, numbers and spelling variants', () => {
        const same = (a: string, b: string) => { const result = compareWords(a, b); return result.matched === result.total && !result.extra.length; };
        expect(same("I'm sure it's 25, isn't it?", 'i am sure it is twenty five is not it')).toBeTrue();
        expect(same('The colour organisation', 'the color organization')).toBeTrue();
        expect(same('We meet at 7:30.', 'we meet at seven thirty')).toBeTrue();
        expect(same('She works here.', 'she work here')).toBeFalse();
    });
    it('names missing, different and extra words at the right place', () => {
        const result = compareWords('We walked home together', 'we work home very together');
        expect(result.words.map(word => word.kind)).toEqual(['match', 'different', 'match', 'match']); expect(result.words[1].heard).toBe('work'); expect(result.extra).toEqual(['very']);
        expect(compareWords('We walked home', 'we home').words.map(word => word.kind)).toEqual(['match', 'missing', 'match']);
    });
    it('uses the closest guess and does not blame words that sound the same', () => {
        expect(closest('Their son is here', ['there sun is hear', 'nothing at all']).matched).toBe(4);
        expect(compareWords('Their son', 'there sun').matched).toBe(0);
    });
});
describe('Loudness of a recording', () => {
    const tone = (seconds: number, loud: number) => new Float32Array(seconds * 16000).map((_, index) => Math.sin(index / 5) * loud);
    const join = (...parts: Float32Array[]) => { const all = new Float32Array(parts.reduce((sum, part) => sum + part.length, 0)); let at = 0; for (const part of parts) { all.set(part, at); at += part.length; } return all; };
    it('leaves out the silence around the speech and counts the pauses inside', () => {
        const shape = voiceShape(join(tone(0.5, 0), tone(1, 0.5), tone(0.4, 0), tone(1, 0.5), tone(0.5, 0)), 16000)!;
        expect(shape.seconds).toBeCloseTo(2.4, 1); expect(shape.pauses).toBe(1);
    });
    it('finds no voice in silence', () => expect(voiceShape(tone(1, 0), 16000)).toBeNull());
});
describe('Pronunciation tips', () => {
    const word = (...phonemes: [string, number | null][]): SpeechWord => ({ word: 'x', accuracy: 50, errorType: 'Mispronunciation', offsetMs: 0, durationMs: 0, phonemes: phonemes.map(([phoneme, accuracy]) => ({ phoneme, accuracy })) });
    it('follows a low score only', () => {
        expect(pronunciationTips(word(['th', 90], ['ih', 90], ['ng', null]))).toEqual([]);
        expect(pronunciationTips(word(['th', 20], ['ih', 10], ['ng', 95])).map(tip => tip.sound)).toEqual(['th']);
        expect(pronunciationTips(word(['k', 90], ['ae', 90], ['t', 30]))[0].text).toContain('Âm cuối');
    });
});
describe('Word check by the browser', () => {
    class FakeRecognition {
        static last: FakeRecognition; static state = 'downloadable';
        static available = async () => FakeRecognition.state;
        onstart: (() => void) | null = null; onend: (() => void) | null = null; onerror: ((event: { error: string }) => void) | null = null;
        onresult: ((event: { results: { transcript: string }[][] }) => void) | null = null;
        lang = ''; processLocally?: boolean; started = false;
        constructor() { FakeRecognition.last = this; }
        start() { this.started = true; } stop() { this.onend?.(); } abort() { /* The service does not wait for an answer. */ }
    }
    const scope = window as unknown as Record<string, unknown>, original = [scope['SpeechRecognition'], scope['webkitSpeechRecognition']];
    const use = (type: unknown) => { scope['SpeechRecognition'] = type; scope['webkitSpeechRecognition'] = type; };
    const service = (way: 'again' | 'recording' = 'again') => { const made = new WordCheckService(new NgZone({})); (made as { way: string }).way = way; return made; };
    const options = { locale: 'en-US', local: false, seconds: 1 };
    const problem = (check: Promise<unknown>) => check.then(() => 'none', (error: WordCheckFailure) => error.problem);
    beforeEach(() => { use(FakeRecognition); FakeRecognition.state = 'downloadable'; });
    afterEach(() => { [scope['SpeechRecognition'], scope['webkitSpeechRecognition']] = original; });
    it('returns every guess, joining the parts of one sentence', async () => {
        const check = service().check(options), item = FakeRecognition.last; expect(item.started).toBeTrue(); expect(item.lang).toBe('en-US'); expect(item.processLocally).toBeUndefined();
        item.onresult!({ results: [[{ transcript: 'good' }, { transcript: 'could' }], [{ transcript: 'morning' }]] }); item.onend!();
        expect(await check).toEqual(['good morning', 'could morning']);
    });
    it('names each problem of the browser', async () => {
        for (const [error, expected] of [['not-allowed', 'microphone'], ['audio-capture', 'microphone'], ['service-not-allowed', 'service'], ['network', 'offline'], ['language-not-supported', 'language'], ['no-speech', 'silence'], ['aborted', 'cancelled'], ['new-error', 'service']]) {
            const check = problem(service().check(options)); FakeRecognition.last.onerror!({ error }); FakeRecognition.last.onend!(); expect(await check).withContext(error).toBe(expected);
        }
        const silent = problem(service().check(options)); FakeRecognition.last.onend!(); expect(await silent).toBe('silence');
    });
    it('stops when the learner leaves and is ready again', async () => {
        const checker = service(), check = problem(checker.check(options)); expect(checker.checking).toBeTrue(); checker.stop();
        expect(await check).toBe('cancelled'); expect(checker.checking).toBeFalse();
    });
    it('does nothing without the API, and only an installed pack counts as local', async () => {
        const checker = service(); expect(await checker.pack('en-US')).toBe('none'); FakeRecognition.state = 'available'; expect(await checker.pack('en-US')).toBe('ready');
        use(undefined); expect(new WordCheckService(new NgZone({})).way).toBeNull();
    });
    it('offers the language pack only where the browser can download it, and downloads it only when asked', async () => {
        const install = jasmine.createSpy('install').and.resolveTo(true); use(Object.assign(class extends FakeRecognition { }, { available: FakeRecognition.available, install }));
        const checker = service(); expect(await checker.pack('en-US')).toBe('missing'); expect(install).not.toHaveBeenCalled();
        expect(await checker.install('en-US')).toBeTrue(); expect(install).toHaveBeenCalledOnceWith({ langs: ['en-US'], processLocally: true });
    });
    it('never opens the microphone when the recording cannot be given to the browser', async () => {
        const before = FakeRecognition.last; expect(await problem(service('recording').check(options))).toBe('service'); expect(FakeRecognition.last).toBe(before);
    });
});
