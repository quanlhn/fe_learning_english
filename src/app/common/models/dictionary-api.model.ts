export type DictionaryKind = 'ALL' | 'WORD' | 'IDIOM' | 'COLLOCATION';
export interface DictionaryItem {
    id: string;
    headword: string;
    type: string;
    partsOfSpeech: string[];
    ipa: string | null;
    level: string | null;
    /** Null until the sense is translated; definition is the fallback. */
    meaning: string | null;
    definition: string | null;
}
export interface DictionarySearch { query: string; items: DictionaryItem[]; byWord?: boolean; }
export interface DictionarySense {
    id: string;
    type: string;
    partOfSpeech: string;
    level: string | null;
    ipaUk: string | null;
    ipaUs: string | null;
    meaning: string | null;
    definition: string | null;
    example: string | null;
    exampleMeaning: string | null;
    patterns: string[];
    labels: string[];
    synonyms: string[];
    antonyms: string[];
    topics: { title: string; parentTitle: string | null }[];
    sourceUrl: string | null;
}
export interface DictionaryRelated { id: string; headword: string; type: string; meaning: string | null; }
export interface DictionaryEntry { id: string; headword: string; ipaUk: string | null; ipaUs: string | null; senses: DictionarySense[]; related: DictionaryRelated[]; }
