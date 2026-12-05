/**
 * 10-case dedicated historical era pure-acoustic BGM map for Decameron.
 *
 * Each case maps to its own Lyria-generated 64kbps stereo 44100Hz seamless MP3 loop
 * stored under `public/audio/bgm/<caseId>.mp3`, while preserving the 4 fallback
 * category BGM tracks.
 */
export const CASE_BGM_URLS: Record<string, string> = {
  'ides-of-march': '/audio/bgm/ides-of-march.mp3',
  'christopher-marlowe': '/audio/bgm/christopher-marlowe.mp3',
  'martin-guerre': '/audio/bgm/martin-guerre.mp3',
  'pazzi-conspiracy': '/audio/bgm/pazzi-conspiracy.mp3',
  'princes-in-the-tower': '/audio/bgm/princes-in-the-tower.mp3',
  'kirk-o-field': '/audio/bgm/kirk-o-field.mp3',
  'joan-of-arc': '/audio/bgm/joan-of-arc.mp3',
  'iron-mask': '/audio/bgm/iron-mask.mp3',
  'alexander-cup': '/audio/bgm/alexander-cup.mp3',
  'knights-templar': '/audio/bgm/knights-templar.mp3',
};
