import { SpeechWord } from '../../common/models/shadowing.model';
export interface PronunciationTip { sound: string; text: string; }
/** Our own starting point, not an Azure standard. Adjust it once there are real recordings to compare. */
export const WEAK_SOUND = 60;
/** Azure names sounds with its own letters (SAPI) or with IPA. */
const SAPI_VOWELS = new Set(['aa', 'ae', 'ah', 'ao', 'aw', 'ax', 'axr', 'ay', 'eh', 'er', 'ey', 'ih', 'ix', 'iy', 'ow', 'oy', 'uh', 'uw']);
function consonant(sound: string): boolean { return !SAPI_VOWELS.has(sound) && !/[aeiouæɑɒɔəɚɛɜɝɪʊʌ]/.test(sound); }
/** Advice for sounds Vietnamese learners often miss. It follows a low score only; Azure does not say which sound was heard instead. */
export function pronunciationTips(word: SpeechWord): PronunciationTip[] {
    const sounds = word.phonemes.map(item => ({ ...item, name: item.phoneme.toLowerCase().replace(/[ˈˌ.\d]/g, '') }));
    const tips = new Map<string, PronunciationTip>();
    sounds.forEach((item, index) => {
        if (item.accuracy === null || item.accuracy >= WEAK_SOUND || !consonant(item.name)) return;
        const last = index === sounds.length - 1;
        const beside = index > 0 && consonant(sounds[index - 1].name) || !last && consonant(sounds[index + 1].name);
        const text = ['th', 'θ'].includes(item.name) ? 'Đặt đầu lưỡi giữa hai hàm răng rồi thổi hơi ra, không bật lưỡi như âm “t”.'
            : ['dh', 'ð'].includes(item.name) ? 'Đặt đầu lưỡi giữa hai hàm răng, thổi hơi và rung cổ họng, không đọc như “đ” hay “d”.'
            : ['sh', 'ʃ'].includes(item.name) ? 'Tròn môi và kéo lưỡi hơi lùi về sau. Âm “s” thì lưỡi sát chân răng và môi không tròn.'
            : item.name === 's' && !last && !beside ? 'Để đầu lưỡi sát chân răng, môi không tròn. Tròn môi sẽ thành âm “sh”.'
            : item.name === 'z' && last ? 'Rung cổ họng tới hết từ, đừng kết thúc bằng âm “s”.'
            : beside ? 'Đọc chậm từng phụ âm đứng cạnh nhau rồi nối lại, đừng bỏ âm nào.'
            : last ? 'Âm cuối chưa rõ. Đọc trọn âm cuối trước khi sang từ sau, đừng nuốt.' : '';
        if (text && !tips.has(text)) tips.set(text, { sound: item.phoneme, text });
    });
    return [...tips.values()];
}
