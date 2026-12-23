import { expect, it } from 'vitest';
import { plainText } from '../web/src/ui/dom.ts';

it('a search finds a name with or without its accents', () => {
  expect(plainText('Trépanier')).toBe('trepanier'); expect(plainText('TREPANIER')).toBe('trepanier'); expect(plainText("Carr's Landing")).toBe("carr's landing");
});
