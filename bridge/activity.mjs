const VIDEO_ID = /^[\w-]{11}$/;
// These static product icons are independent of the current video's cover.
const YOUTUBE_LOGO = 'https://www.gstatic.com/images/branding/product/1x/youtube_64dp.png';
const MUSIC_LOGO = 'https://www.gstatic.com/images/branding/product/1x/youtube_music_64dp.png';
// Keys for the six PNG assets uploaded to the configured Discord application.
const moodImages = new Map([
  ['😊', 'mamo_happy'], ['😌', 'mamo_relaxed'], ['🥺', 'mamo_emotional'],
  ['😢', 'mamo_sad'], ['🔥', 'mamo_energetic'], ['💤', 'mamo_sleepy']
]);
// This preference never resolves to a Discord image asset.
const HIDE_ICON = 'no_icon';
const isMood = value => value === HIDE_ICON || moodImages.has(value);
const TTL_MS = 45_000;
const segmenter = new Intl.Segmenter('th', { granularity: 'grapheme' });

function clean(value, fallback = '') {
  if (typeof value !== 'string') return fallback;
  const cleaned = value.toWellFormed().replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, '')
    .replace(/\s+/g, ' ').trim();
  let result = '';
  for (const {segment} of segmenter.segment(cleaned)) {
    if (Buffer.byteLength(result + segment) > 128) break;
    result += segment;
  }
  result = result.trim();
  return [...result].length === 1 ? result + ' ·' : result || fallback;
}

export function validatePayload(body) {
  if (!body || !Number.isSafeInteger(body.tabId) || body.tabId < 0 || body.tabId > 2 ** 31 - 1) throw new Error('Invalid tab');
  if (body.media === null) return { tabId: body.tabId, media: null };
  const m = body.media;
  if (!m || !['youtube', 'music'].includes(m.platform) || typeof m.videoId !== 'string' || !VIDEO_ID.test(m.videoId)) throw new Error('Invalid media');
  if (!Number.isFinite(m.position) || m.position < 0 || m.position > 14 * 86400 ||
      typeof m.visible !== 'boolean' || !Number.isFinite(m.rate) || m.rate < 0.25 || m.rate > 4) throw new Error('Invalid playback');
  if (m.duration !== null && (!Number.isFinite(m.duration) || m.duration <= 0 || m.duration > 14 * 86400 || m.position > m.duration + 3)) throw new Error('Invalid duration');
  const title = clean(m.title);
  if (!title) throw new Error('Missing title');
  return { tabId: body.tabId, media: {
    mood: isMood(m.mood) ? m.mood : '',
    platform: m.platform, videoId: m.videoId, title,
    channel: clean(m.channel, m.platform === 'music' ? 'YouTube Music' : 'YouTube'),
    position: m.position, duration: m.duration, visible: m.visible, rate: m.rate,
    listening: m.platform === 'music' || m.listening === true,
    links: m.links === true, inlineIcon: m.inlineIcon === true
  }};
}

export class PlaybackStore {
  items = new Map();
  priority = 0;
  set(body, now = Date.now()) {
    const { tabId, media } = validatePayload(body);
    if (!media) { this.items.delete(tabId); return; }
    const previous = this.items.get(tabId);
    const same = previous && previous.media.videoId === media.videoId && previous.media.platform === media.platform;
    const anchor = now - media.position / media.rate * 1000;
    const canReuse = same && previous.media.rate === media.rate && Math.abs(previous.anchor - anchor) < 3_000;
    // Repeated heartbeats must never steal priority from another tab.
    const priority = same && previous.media.visible === media.visible ? previous.priority : ++this.priority;
    if (this.items.size >= 100 && !previous) this.items.delete(this.items.keys().next().value);
    this.items.set(tabId, { media, anchor: canReuse ? previous.anchor : anchor, last: now, priority });
  }
  setMood(mood) {
    if (mood !== '' && !isMood(mood)) throw new Error('Invalid mood');
    for (const {media} of this.items.values()) media.mood = mood;
  }
  clear() { this.items.clear(); }
  select(now = Date.now()) {
    for (const [id, entry] of this.items) if (now - entry.last > TTL_MS) this.items.delete(id);
    return [...this.items.values()].sort((a, b) => Number(b.media.visible) - Number(a.media.visible) || b.priority - a.priority)[0] ?? null;
  }
}

export function createActivity(entry, mode = 'full') {
  if (!entry) return null;
  const { media: m, anchor } = entry;
  const music = m.platform === 'music';
  const service = music ? 'YouTube Music' : 'YouTube';
  const activity = {
    name: service,
    type: mode === 'basic' ? 0 : m.listening ? 2 : 3,
    details: m.title,
    state: m.channel,
    instance: false
  };
  const rich = mode === 'full' || mode === 'cover';
  // Request the activity name in member lists. Keep the track in details.
  if (rich) activity.status_display_type = 0;
  if (m.duration !== null) {
    const start = Math.floor(anchor / 1000);
    activity.timestamps = { start, end: Math.max(start + 1, Math.floor((anchor + m.duration / m.rate * 1000) / 1000)) };
  }
  if (rich && m.links) {
    const url = (music ? 'https://music.youtube.com/watch?v=' : 'https://www.youtube.com/watch?v=') + m.videoId;
    // Inline and cover-only modes suppress the badge. Omit large_text
    // in every mode to avoid a duplicate platform line under the artist.
    const showBadge = mode === 'full' && !m.inlineIcon && m.mood !== HIDE_ICON;
    activity.assets = {
      large_url: url,
      // Use the widescreen thumbnail so Discord crops the artwork without the 4:3 padding.
      large_image: 'https://i.ytimg.com/vi/' + m.videoId + '/mqdefault.jpg'
    };
    if (showBadge) {
      activity.assets.small_image = moodImages.get(m.mood) ?? (music ? MUSIC_LOGO : YOUTUBE_LOGO);
      activity.assets.small_text = service;
      activity.assets.small_url = url;
    }
    activity.buttons = [{ label: m.listening ? 'Listen on YouTube' : 'Watch on YouTube', url }];
  }
  return activity;
}
