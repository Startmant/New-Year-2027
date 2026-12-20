/**
 * Central Configuration & Personalization Tokens
 */

export const RECIPIENT_NAME = 'Special One';
export const SENDER_NAME = 'Your Secret Admirer';
export const REVEAL_SENDER_ON_FINAL = false;

// Creator / Developer identity (kept distinct from recipient & romantic sender)
export const CREATOR_NAME = 'Suraj Singh';
export const CREATOR_CREDIT = 'Designed & Developed by Suraj Singh.';
export const CREATOR_SIGNATURE = 'A little creation by Suraj Singh ❤️';

export const SITE_TITLE = 'A Little Something for You';
export const OCCASION_YEAR = '2027';

// Non-negotiable exact YouTube song reference (Official YouTube IFrame Player API only)
export const YOUTUBE_URL = 'https://youtu.be/7eKJFnvYfOE';
export const YOUTUBE_VIDEO_ID = '7eKJFnvYfOE';

// Generated cinematic movie-still environments
export const CINEMA_SCENES = {
  moonlitGarden: '/src/assets/images/cinema_moonlit_garden_1797746528500.jpg',
  magicalSky: '/src/assets/images/cinema_magical_sky_1797746528587.jpg',
  finaleSky: '/src/assets/images/cinema_finale_sky_1797746529799.jpg',
} as const;

export interface PersonalizationState {
  recipientName: string;
  senderName: string;
  revealSenderOnFinal: boolean;
}

export const DEFAULT_PERSONALIZATION: PersonalizationState = {
  recipientName: RECIPIENT_NAME,
  senderName: SENDER_NAME,
  revealSenderOnFinal: REVEAL_SENDER_ON_FINAL,
};

const STORAGE_KEY = 'alittle_something_cinema_2027';

export function loadPersonalization(): PersonalizationState {
  const result: PersonalizationState = { ...DEFAULT_PERSONALIZATION };
  if (typeof window === 'undefined') return result;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersonalizationState>;
      if (typeof parsed.recipientName === 'string' && parsed.recipientName.trim()) {
        result.recipientName = parsed.recipientName.trim().slice(0, 48);
      }
      if (typeof parsed.senderName === 'string' && parsed.senderName.trim()) {
        result.senderName = parsed.senderName.trim().slice(0, 48);
      }
      if (typeof parsed.revealSenderOnFinal === 'boolean') {
        result.revealSenderOnFinal = parsed.revealSenderOnFinal;
      }
    }
  } catch {
    // Ignore storage issues
  }

  try {
    const params = new URLSearchParams(window.location.search);
    const to = params.get('to');
    const from = params.get('from');
    const reveal = params.get('reveal');

    if (to && to.trim()) result.recipientName = to.trim().slice(0, 48);
    if (from && from.trim()) result.senderName = from.trim().slice(0, 48);
    if (reveal === '1' || reveal === 'true') result.revealSenderOnFinal = true;
    if (reveal === '0' || reveal === 'false') result.revealSenderOnFinal = false;
  } catch {
    // Ignore URL errors
  }

  return result;
}

export function savePersonalization(state: PersonalizationState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota issues
  }
}

export function buildShareableUrl(state: PersonalizationState): string {
  const url = new URL(window.location.href);
  url.search = '';
  if (state.recipientName !== DEFAULT_PERSONALIZATION.recipientName) {
    url.searchParams.set('to', state.recipientName);
  }
  if (state.senderName !== DEFAULT_PERSONALIZATION.senderName) {
    url.searchParams.set('from', state.senderName);
  }
  if (state.revealSenderOnFinal) {
    url.searchParams.set('reveal', '1');
  }
  return url.toString();
}

export interface SceneMeta {
  index: number;
  id: string;
  label: string;
}

export const SCENES: SceneMeta[] = [
  { index: 0, id: 'opening', label: 'The Opening' },
  { index: 1, id: 'sky', label: 'Magical Sky' },
  { index: 2, id: 'letter', label: 'Secret Letter' },
  { index: 3, id: 'explosion', label: '2027' },
  { index: 4, id: 'secret', label: 'Little Secret' },
  { index: 5, id: 'finale', label: 'The Ending' },
];
