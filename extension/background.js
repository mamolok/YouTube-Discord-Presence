const HOST = 'http://127.0.0.1:38743';
const POPUP_URL = chrome.runtime.getURL('popup.html');
const DEFAULTS = { mood: '', enabled: false, links: false, listening: false, inlineIcon: false };
const trackedTabs = new Set();
let queue = Promise.resolve();
let localKey;

function enqueue(task) {
  const pending = queue.then(task);
  queue = pending.catch(() => {});
  return pending;
}

async function pairingKey() {
  if (localKey) return localKey;
  try {
    const response = await fetch(chrome.runtime.getURL('local-pairing.json'), { cache: 'no-store' });
    const { token } = await response.json();
    if (typeof token === 'string' && /^[a-f0-9]{64}$/.test(token)) return localKey = token;
  } catch { /* Start.cmd creates this private resource on first launch. */ }
  throw new Error('pair');
}

async function callBridge(path, body = {}) {
  const token = await pairingKey();
  let response;
  try {
    response = await fetch(HOST + path, {
      method: 'POST', redirect: 'error', credentials: 'omit', cache: 'no-store',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
      body: JSON.stringify(body), signal: AbortSignal.timeout(2200)
    });
  } catch { throw new Error('start'); }
  if (response.status === 401 || response.status === 403) {
    localKey = null;
    throw new Error('mismatch');
  }
  if (!response.ok) throw new Error('refresh');
  return response.json();
}

function fromYouTube(sender) {
  if (!Number.isInteger(sender.tab?.id) || sender.tab.incognito || sender.frameId !== 0) return false;
  try {
    return ['https://www.youtube.com', 'https://music.youtube.com'].includes(new URL(sender.url).origin);
  } catch { return false; }
}

async function receivePlayback(sender, media) {
  const tabId = sender.tab.id;
  const prefs = await chrome.storage.local.get(DEFAULTS);
  if (!prefs.enabled) return;
  if (media === null) {
    if (!trackedTabs.delete(tabId)) return;
  } else {
    if (!media || typeof media !== 'object') return;
    trackedTabs.add(tabId);
    const platform = new URL(sender.url).hostname === 'music.youtube.com' ? 'music' : 'youtube';
    media = { ...media, platform, mood: prefs.mood, links: prefs.links === true, inlineIcon: prefs.inlineIcon === true, listening: prefs.listening === true };
  }
  await callBridge('/v1/playback', { tabId, media });
}

async function control(message) {
  const old = await chrome.storage.local.get(DEFAULTS);
  if (message.kind === 'mood' && old.enabled) {
    await callBridge('/v1/mood', { mood: old.mood });
  }
  if (message.kind === 'settings') {
    const next = {
      enabled: message.enabled === true, links: message.links === true,
      listening: message.listening === true, inlineIcon: message.inlineIcon === true
    };
    await chrome.storage.local.set(next);
    if (old.enabled && (!next.enabled || old.links !== next.links || old.listening !== next.listening || old.inlineIcon !== next.inlineIcon)) {
      trackedTabs.clear();
      await callBridge('/v1/reset');
    }
  }
  return { ok: true, status: await callBridge('/v1/status') };
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (!message || sender.id !== chrome.runtime.id) return;
  if (message.kind === 'playback' && fromYouTube(sender)) {
    enqueue(() => receivePlayback(sender, message.media))
      .then(() => sendResponse({ ok: true }), () => sendResponse({ ok: false }));
    return true;
  }
  if (sender.url !== POPUP_URL || !['status', 'settings', 'mood'].includes(message.kind)) return;
  enqueue(() => control(message)).then(sendResponse, e => sendResponse({ ok: false, error: e.message }));
  return true;
});

chrome.tabs.onRemoved.addListener(tabId => {
  enqueue(async () => {
    if (trackedTabs.delete(tabId)) await callBridge('/v1/playback', { tabId, media: null });
  }).catch(() => {});
});
