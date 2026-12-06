// Checks on the print-sheet word lists in public/data/print.
import { describe, expect, it } from 'vitest';
import fs from 'node:fs';

const dir = new URL('../public/data/print/', import.meta.url);
const read = (f: string) => JSON.parse(fs.readFileSync(new URL(f, dir), 'utf8'));

describe('print data', () => {
  const levels = read('levels.json') as { level: number; words: number; file: string }[];
  it('lists HSK 1–3', () => expect(levels.map((l) => l.level)).toEqual([1, 2, 3]));
  for (const l of levels) {
    it(`HSK ${l.level}: numbered 1..N with every field filled`, () => {
      const words = read(l.file).words as { no: number; word: string; pinyin: string; translation: string }[];
      expect(words.length).toBe(l.words);
      words.forEach((w, i) => {
        expect(w.no).toBe(i + 1);
        expect(w.word && w.pinyin && w.translation).toBeTruthy();
      });
    });
  }
  it('HSK 1 has the 300 words of the 2025 list', () => {
    const words = read('hsk1.json').words;
    expect(words.length).toBe(300);
    expect(words[0].word).toBe('爱');
    expect(words[13]).toMatchObject({ word: '不客气', pinyin: 'bú kèqi' });
    expect(words[299]).toMatchObject({ word: '做饭', pinyin: 'zuò fàn' });
  });
  it('HSK 2 has the 200 new words of the 2025 list', () => {
    const words = read('hsk2.json').words;
    expect(words.length).toBe(200);
    expect(words[0]).toMatchObject({ word: '啊', pinyin: 'a' });
    expect(words[57]).toMatchObject({ word: '花', pinyin: 'huā' });
    expect(words[199]).toMatchObject({ word: '左边', pinyin: 'zuǒbian' });
  });
  it('HSK 3 has the 500 new words of the 2025 list', () => {
    const words = read('hsk3.json').words;
    expect(words.length).toBe(500);
    expect(words[0]).toMatchObject({ word: '阿姨', pinyin: 'āyí' });
    expect(words[86]).toMatchObject({ word: '得', pinyin: 'děi' });
    expect(words[499]).toMatchObject({ word: '作业', pinyin: 'zuòyè' });
  });
});
