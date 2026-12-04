/**
 * Static pre-recorded voice audio map.
 * Maintained automatically by scripts/gen_voices_38.mjs — ONLY physically present MP3 files
 * may be registered here so the client never emits 404 requests.
 */

export const STATIC_VOICE_MAP: Record<string, string> = {};

export const STATIC_CUTSCENE_VOICE_MAP: Record<string, string> = {};

/**
 * Available Lyria European classical acoustic BGM tracks.
 * Populated only when static MP3 files exist under public/audio/bgm/.
 */
export const AVAILABLE_BGM_URLS: Record<string, string> = {
  'crown-chamber': '/audio/bgm/crown-chamber.mp3',
  'state-tribunal': '/audio/bgm/state-tribunal.mp3',
  'magistrate-court': '/audio/bgm/magistrate-court.mp3',
  'chronicle-hall': '/audio/bgm/chronicle-hall.mp3',
};
