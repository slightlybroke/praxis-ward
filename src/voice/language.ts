// Prompt language blocks for the voice personas. Mirrors backend/lang.py
// (the backend applies the same rules to nurse, coach and lesson prompts).

import type { Lang } from '../game/lang';

const HI =
  'LANGUAGE: Speak natural, everyday spoken Hindi, written in Devanagari script only (never Roman letters for Hindi words). ' +
  'Common English medical loanwords are natural in Hindi speech and allowed, for example BP, sugar, test, report, tablet, injection, X-ray, ECG, doctor, hospital. ' +
  'Keep sentences short and conversational, the way a person in India really talks to a doctor. ' +
  'Address the doctor respectfully as "आप". Always reply in Hindi, even when the doctor mixes in English or Kannada words.';

const KN =
  'LANGUAGE: Speak natural, everyday spoken Kannada, written in Kannada script only (never Roman letters for Kannada words). ' +
  'Common English medical loanwords are natural in spoken Kannada and allowed, for example BP, sugar, test, report, tablet, injection, X-ray, ECG, doctor, hospital. ' +
  'Keep sentences short and conversational, the way a person in Karnataka really talks to a doctor. ' +
  'Address the doctor respectfully as "ನೀವು". Always reply in Kannada, even when the doctor mixes in English or Hindi words.';

const LANG_RULES: Record<Exclude<Lang, 'en'>, string> = { hi: HI, kn: KN };

/** Always on: people mix languages mid-sentence and speech-to-text garbles it. Mirrors backend/lang.py. */
export const MIXED_SPEECH =
  'MIXED LANGUAGES: The doctor may mix languages inside one sentence (Hinglish, Kannada with English and Hindi), in any script or in Roman letters, and speech-to-text may garble or half-transcribe it. Understand the meaning whatever the mix and answer what they meant. Never say you did not understand and never comment on their language. ';
export const MIXED_SPEECH_EN = MIXED_SPEECH + 'Reply in simple Indian English (a common word like haan or accha is fine).';

/** Language block appended to a persona prompt: mixed-speech understanding always,
 *  plus the output-language rules for a non-English session. */
export function languageBlock(lang: Lang, opts: { female?: boolean } = {}): string {
  if (lang === 'en') return MIXED_SPEECH_EN;
  const parts = [
    LANG_RULES[lang],
    MIXED_SPEECH,
    'Your very first line and every reply must follow this language rule, even though the instructions above are written in English. No translations and no English duplicate of the same sentence.  Keep the natural hesitations and short replies described above, but in this language.',
  ];
  if (lang === 'hi') {
    parts.push(
      opts.female
        ? 'You are a woman: use feminine Hindi verb forms for yourself ("मैं आई थी", "मैं कर रही हूँ").'
        : 'You are a man: use masculine Hindi verb forms for yourself ("मैं आया था", "मैं कर रहा हूँ").',
    );
  }

  return parts.join('\n');
}

export function withLanguage(prompt: string, lang: Lang, opts: { female?: boolean } = {}): string {
  const block = languageBlock(lang, opts);
  return block ? `${prompt}\n\n${block}` : prompt;
}
