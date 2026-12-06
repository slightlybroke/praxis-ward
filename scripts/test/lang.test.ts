/**
 * Session language (en / hi / kn): normalisation, locale map,
 * script detection and the persona language blocks.
 */

import test from 'node:test';
import assert from 'node:assert/strict';

import { LANGS, LANG_LABEL, LANG_LOCALE, LANG_NAME, langOfText, normLang } from '../../src/game/lang.ts';
import { languageBlock, withLanguage } from '../../src/voice/language.ts';

test('normLang falls back to English for anything unknown', () => {
  assert.equal(normLang('hi'), 'hi');
  assert.equal(normLang('kn'), 'kn');
  assert.equal(normLang('ta'), 'en');
  assert.equal(normLang('te'), 'en');
  assert.equal(normLang('mr'), 'en');
  assert.equal(normLang('bn'), 'en');
  assert.equal(normLang('fr'), 'en');
  assert.equal(normLang(null), 'en');
});

test('locales and toggle labels cover every language', () => {
  assert.deepEqual([...LANGS], ['en', 'hi', 'kn']);
  for (const l of LANGS) {
    assert.ok(LANG_LABEL[l] && LANG_NAME[l], l);
    assert.equal(LANG_LOCALE[l], `${l}-IN`);
  }
  assert.equal(LANG_LABEL.en, 'EN');
});

test('langOfText detects each Indic script', () => {
  assert.equal(langOfText('मुझे सीने में दर्द है'), 'hi');
  assert.equal(langOfText('ನನಗೆ ಎದೆ ನೋವು ಇದೆ'), 'kn');
  assert.equal(langOfText('Chest pain since morning'), 'en');
  assert.equal(langOfText('BP बढ़ा हुआ है'), 'hi');
});


test('English gets only the mixed-speech rule; hi and kn name their script', () => {
  assert.match(languageBlock('en'), /MIXED LANGUAGES/);
  assert.match(languageBlock('en'), /Indian English/);
  assert.match(withLanguage('base', 'en'), /^base\n\nMIXED LANGUAGES/);
  const hi = withLanguage('base', 'hi', { female: true });
  assert.match(hi, /Devanagari/);
  assert.match(hi, /feminine Hindi/);
  assert.match(hi, /Always reply in Hindi/);
  assert.match(hi, /MIXED LANGUAGES/);
  assert.match(languageBlock('hi', { female: false }), /masculine Hindi/);
  const kn = withLanguage('base', 'kn');
  assert.match(kn, /Kannada script/);
  assert.match(kn, /Always reply in Kannada/);
  assert.doesNotMatch(kn, /Always reply in Hindi/);
  assert.doesNotMatch(kn, /feminine Hindi/);
});

