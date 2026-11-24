// Checks on the print-sheet word lists in public/data/print.
import { describe, expect, it } from 'vitest';
import fs from 'node:fs';

const dir = new URL('../public/data/print/', import.meta.url);
const read = (f: string) => JSON.parse(fs.readFileSync(new URL(f, dir), 'utf8'));

describe('print data', () => {
  const levels = read('levels.json') as { level: number; words: number; file: string }[];
  it('lists HSK 1', () => expect(levels.map((l) => l.level)).toContain(1));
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
});
