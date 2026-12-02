import { Level, Part } from '../../common/models/learning-api.model';
import { AdminContent, AdminSegment, AdminTemplate, VocabularyWord } from '../../common/models/admin-authoring.model';

export interface EditorState {
    title: string; knowledgeKey: string; knowledgeTitle: string; level: Level; instruction: string; text: string; context: string;
    options: string[]; correctIndex: number; answers: string; sentence: string; alternateSentences: string; errorParts: string[]; errorIndex: number;
    evidence: string[]; evidenceIndex: number; explanation: string; example: string; hint: string; transcript: string;
    mediaId: string | null; locale: string; segments: AdminSegment[]; vocabularySenseId: string | null; shuffled: boolean;
}
export function newEditor(template: AdminTemplate, level: Level = 'B1'): EditorState {
    return { title: template.title, knowledgeKey: `${template.area.toLowerCase()}:${crypto.randomUUID()}`, knowledgeTitle: '', level,
        instruction: template.instruction, text: '', context: '', options: ['', '', '', ''], correctIndex: 0, answers: '', sentence: '', alternateSentences: '',
        errorParts: ['', '', ''], errorIndex: 0, evidence: ['', ''], evidenceIndex: 0, explanation: '', example: '', hint: '', transcript: '',
        mediaId: null, locale: 'en-US', segments: [], vocabularySenseId: null, shuffled: true };
}
const lines = (text: string) => text.split('\n').map(value => value.trim()).filter(Boolean);
const parts = (values: string[], prefix: string): Part[] => values.map((text, index) => ({ id: prefix + (index + 1), text: text.trim() }));
const rotated = <T>(values: T[]) => values.length > 1 ? [...values.slice(1), values[0]] : values;
export function buildQuestion(template: AdminTemplate, state: EditorState, complete = true): AdminContent {
    if (!state.title.trim()) throw new Error('Điền tên câu hỏi để lưu nháp.');
    if (complete && (!state.text.trim() || !state.knowledgeTitle.trim())) throw new Error('Điền nội dung và mục kiến thức trước khi gửi duyệt.');
    if (complete && template.area === 'READING' && !state.context.trim()) throw new Error('Nhập đoạn văn cho bài đọc.');
    const prompt = { instruction: state.instruction.trim(), text: state.text.trim(), context: state.context.trim() || null, options: [] as Part[], tiles: [] as Part[], sentences: [] as Part[], errorSegments: [] as Part[], audioUrl: state.mediaId ? `/api/learning/media/${state.mediaId}` : null };
    const rules = { acceptedText: lines(state.answers), correctOptionIds: [] as string[], acceptedOrders: [] as string[][], correctEvidenceIds: [] as string[], errorSegmentId: null as string | null, caseSensitive: false, ignoreTerminalPunctuation: true };
    if (template.type === 'SINGLE_CHOICE' || template.type === 'READING_EVIDENCE') {
        if (complete && (state.options.length < 2 || state.options.length > 8 || state.options.some(option => !option.trim()) || state.correctIndex >= state.options.length)) throw new Error('Điền đầy đủ 2–8 phương án và chọn đáp án đúng.');
        prompt.options = parts(state.options, 'o'); rules.correctOptionIds = prompt.options[state.correctIndex] ? [prompt.options[state.correctIndex].id] : [];
    }
    if (template.type === 'READING_EVIDENCE') { prompt.sentences = parts(state.evidence, 's'); if (complete && (!state.evidence.length || state.evidence.some(text => !text.trim()) || state.evidenceIndex>=state.evidence.length)) throw new Error('Điền đầy đủ các câu bằng chứng và chọn câu đúng.'); rules.correctEvidenceIds = prompt.sentences[state.evidenceIndex] ? [prompt.sentences[state.evidenceIndex].id] : []; }
    if (template.type === 'WORD_ASSEMBLY') {
        const word = rules.acceptedText[0] || ''; if (complete && !/^[A-Za-z'-]+$/.test(word)) throw new Error('Dạng ghép chữ cần một từ tiếng Anh, không có khoảng trắng.');
        const tiles = parts(Array.from(word), 't'); prompt.tiles = state.shuffled ? rotated(tiles) : tiles;
    }
    if (template.type === 'SENTENCE_ORDER') {
        const tiles = parts(state.sentence.trim().split(/\s+/).filter(Boolean), 't'); if (complete && tiles.length < 2) throw new Error('Nhập câu đúng có ít nhất hai từ.');
        rules.acceptedOrders = [tiles.map(tile => tile.id)]; rules.acceptedText = [state.sentence.trim(), ...lines(state.alternateSentences)];
        for (const sentence of complete ? lines(state.alternateSentences) : []) {
            const remaining = [...tiles]; const order: string[] = [];
            for (const token of sentence.split(/\s+/)) { const index = remaining.findIndex(tile => tile.text === token); if (index < 0) throw new Error('Mỗi cách xếp khác phải dùng đúng và đủ các từ trong câu gốc.'); order.push(remaining.splice(index, 1)[0].id); }
            if (remaining.length) throw new Error('Cách xếp khác còn thiếu từ.'); rules.acceptedOrders.push(order);
        }
        prompt.tiles = state.shuffled ? rotated(tiles) : tiles;
    }
    if (template.type === 'ERROR_CORRECTION') { prompt.errorSegments = parts(state.errorParts, 'e'); if (complete && state.errorParts.some(text => !text.trim())) throw new Error('Điền đầy đủ các phần của câu lỗi.'); rules.errorSegmentId = prompt.errorSegments[state.errorIndex]?.id || null; }
    if (complete && ['TEXT_INPUT', 'ERROR_CORRECTION'].includes(template.type) && !rules.acceptedText.length) throw new Error('Nhập ít nhất một đáp án được chấp nhận.');
    if (complete && template.type !== 'SELF_RECORDING' && !state.explanation.trim()) throw new Error('Nhập giải thích để người học biết cách sửa.');
    if (complete && (template.area === 'LISTENING' || template.area === 'PRONUNCIATION') && !state.mediaId) throw new Error('Tải audio mẫu trước khi lưu câu hỏi.');
    if (complete && template.area === 'LISTENING' && !state.transcript.trim()) throw new Error('Nhập bản chép lời cho bài nghe.');
    if (complete && template.type === 'SELF_RECORDING' && !state.segments.length) throw new Error('Thêm ít nhất một đoạn shadowing có lời đọc.');
    return { area: template.area, level: state.level, templateKey: template.key, title: state.title.trim(), knowledgeKey: state.knowledgeKey, knowledgeTitle: state.knowledgeTitle.trim() || state.title.trim(),
        definition: { type: template.type, prompt, rules: template.type === 'SELF_RECORDING' ? null : rules, explanation: state.explanation.trim() || null, example: state.example.trim() || null, transcript: state.transcript.trim() || null, hint: state.hint.trim() || null },
        mediaId: state.mediaId, locale: state.locale, segments: template.type === 'SELF_RECORDING' ? structuredClone(state.segments) : [], vocabularySenseId: state.vocabularySenseId };
}
export function loadEditor(content: AdminContent): EditorState {
    const d = content.definition, p = d.prompt, r = d.rules;
    const ordered = r?.acceptedOrders[0]?.map(id => p.tiles.find(tile => tile.id === id)?.text || '') || [];
    return { title: content.title, knowledgeKey: content.knowledgeKey, knowledgeTitle: content.knowledgeTitle, level: content.level, instruction: p.instruction, text: p.text, context: p.context || '',
        options: p.options.map(option => option.text), correctIndex: Math.max(0, p.options.findIndex(option => r?.correctOptionIds.includes(option.id))),
        answers: r?.acceptedText.join('\n') || '', sentence: ordered.join(' '), alternateSentences: r?.acceptedText.slice(1).join('\n') || '',
        errorParts: p.errorSegments.map(part => part.text), errorIndex: Math.max(0, p.errorSegments.findIndex(part => part.id === r?.errorSegmentId)),
        evidence: p.sentences.map(part => part.text), evidenceIndex: Math.max(0, p.sentences.findIndex(part => r?.correctEvidenceIds.includes(part.id))),
        explanation: d.explanation || '', example: d.example || '', hint: d.hint || '', transcript: d.transcript || '', mediaId: content.mediaId, locale: content.locale,
        segments: structuredClone(content.segments), vocabularySenseId: content.vocabularySenseId, shuffled: true };
}
export function applyVocabulary(template: AdminTemplate, state: EditorState, word: VocabularyWord, alternatives: VocabularyWord[]): EditorState {
    const result = structuredClone(state); result.vocabularySenseId = word.senseId;
    if (template.area === 'VOCABULARY' || template.area === 'PRONUNCIATION') result.knowledgeKey = `${template.area === 'VOCABULARY' ? 'vocab' : 'pronunciation'}:${word.senseId}`;
    if (!result.knowledgeTitle || template.area === 'VOCABULARY' || template.area === 'PRONUNCIATION') result.knowledgeTitle = word.term;
    if (template.key === 'VOCAB_EN_VI' || template.key === 'VOCAB_VI_EN') {
        const reverse = template.key === 'VOCAB_VI_EN'; result.title = `${reverse ? 'Từ tiếng Anh' : 'Nghĩa'}: ${word.term}`;
        result.text = reverse ? word.meaning : word.term; const correct = reverse ? word.term : word.meaning;
        const seen = new Set([correct.toLowerCase()]); const choices: string[] = [];
        for (const candidate of alternatives) { const value = reverse ? candidate.term : candidate.meaning; if (candidate.term.toLowerCase() === word.term.toLowerCase() || seen.has(value.toLowerCase())) continue; choices.push(value); seen.add(value.toLowerCase()); if (choices.length === 3) break; }
        result.options = [correct, ...choices]; while (result.options.length < 4) result.options.push(''); result.correctIndex = 0;
        result.explanation = `${word.term} (${word.partOfSpeech}) có nghĩa là: ${word.meaning}.`;
    } else if (template.key === 'VOCAB_ASSEMBLY') { result.text = word.meaning; result.answers = word.term; result.title = `Ghép từ: ${word.term}`; result.explanation = `${word.term}: ${word.meaning}.`; }
    else if (template.key === 'VOCAB_CLOZE') { result.title = `Điền từ: ${word.term}`; result.answers = word.term; result.explanation = `${word.term}: ${word.meaning}.`; if (!result.text) result.text = `_____ (${word.meaning})`; }
    else if (template.key === 'PRONUNCIATION_CHOICE') { result.title = `Phân biệt âm: ${word.term}`;result.text = 'Nghe và chọn từ vừa nghe.';result.options=[word.term,'','',''];result.correctIndex=0;result.explanation=`${word.term} ${word.ipa}`; }
    else if (!result.text) result.text = word.term;
    return result;
}
