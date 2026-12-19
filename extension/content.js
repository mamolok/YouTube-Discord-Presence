(() => {
  'use strict';
  if (chrome.extension?.inIncognitoContext || window.top !== window) return;
  const music = location.hostname === 'music.youtube.com';
  let enabled = false, hiddenPage = false;
  let lastSentAt = 0, lastKey = '', lastPosition = 0, lastRate = 1;
  let timer, heartbeat;

  function text(selector) {
    return document.querySelector(selector)?.textContent?.trim() || '';
  }
  function idFromUrl(href) {
    if (!href) return null;
    try {
      const url = new URL(href, location.origin);
      if (!['https://www.youtube.com', 'https://music.youtube.com'].includes(url.origin)) return null;
      const id = url.pathname === '/watch' ? url.searchParams.get('v') :
        url.pathname.match(/^\/(?:shorts|live)\/([\w-]{11})(?:\/|$)/)?.[1];
      return id && /^[\w-]{11}$/.test(id) ? id : null;
    } catch { return null; }
  }
  function currentId() {
    const pageId = idFromUrl(location.href);
    if (!music) return pageId;
    // Music keeps playing in its bottom bar as the user browses other pages.
    const bar = document.querySelector('ytmusic-player-bar');
    const link = bar?.querySelector('.title a[href*="watch?"], a.title[href*="watch?"], a.image[href*="watch?"]');
    const cover = bar?.querySelector('img.image, #thumbnail img')?.src || '';
    return idFromUrl(link?.href) || pageId || cover.match(/^https:\/\/[\w.-]+\.ytimg\.com\/vi(?:_webp)?\/([\w-]{11})\//)?.[1] || null;
  }
  function snapshot() {
    const videoId = currentId();
    if (!videoId || document.querySelector('#movie_player.ad-showing, #movie_player.ad-interrupting, ytmusic-player.ad-showing, .html5-video-player.ad-showing, ytmusic-player-bar[ad-playing]')) return null;
    const shorts = location.pathname.startsWith('/shorts/');
    const selector = music ? 'ytmusic-player video, #movie_player video' :
      shorts ? 'ytd-reel-video-renderer[is-active] video, ytd-shorts #movie_player video' :
      'ytd-watch-flexy #movie_player video, #movie_player video';
    const players = [...document.querySelectorAll(selector)];
    if (!players.length) players.push(...document.querySelectorAll('video.html5-main-video'));
    const video = players.filter(v => !v.paused && !v.ended && v.readyState >= 2)
      .sort((a, b) => b.clientWidth * b.clientHeight - a.clientWidth * a.clientHeight)[0];
    if (!video) return null;
    const meta = navigator.mediaSession?.metadata;
    let title, channel;
    if (music) {
      title = text('ytmusic-player-bar .title') || meta?.title;
      channel = text('ytmusic-player-bar .byline a') || meta?.artist || text('ytmusic-player-bar .byline');
    } else if (shorts) {
      title = text('ytd-reel-video-renderer[is-active] #video-title, ytd-reel-video-renderer[is-active] h2') || meta?.title;
      channel = text('ytd-reel-video-renderer[is-active] #channel-name, ytd-reel-video-renderer[is-active] a[href^="/@"]') || meta?.artist;
    } else {
      title = text('ytd-watch-metadata h1, #above-the-fold #title h1') || meta?.title;
      channel = text('ytd-watch-metadata #owner #channel-name a, ytd-watch-metadata #channel-name a, #owner ytd-channel-name a') || meta?.artist;
    }
    title ||= document.title.replace(/^\(\d+\)\s*/, '').replace(/\s*[-–]\s*YouTube(?: Music)?\s*$/i, '').trim();
    if (!title || /^youtube(?: music)?$/i.test(title)) return null;
    const position = Number.isFinite(video.currentTime) ? video.currentTime : 0;
    const live = Boolean(document.querySelector('.ytp-live.ytp-live-active, .ytp-live-badge[aria-pressed="true"]'));
    const duration = !live && Number.isFinite(video.duration) && video.duration > 0 && position <= video.duration + 3 ? video.duration : null;
    const rate = video.playbackRate;
    if (!Number.isFinite(rate) || rate < 0.25 || rate > 4) return null;
    return { videoId, title: title.slice(0, 400), channel: (channel || '').slice(0, 400),
      position, duration, rate, visible: !document.hidden };
  }
  function send(media) {
    try {
      chrome.runtime.sendMessage({ kind: 'playback', media }).catch(() => {});
    } catch { clearInterval(heartbeat); enabled = false; }
  }
  function publish(force = false) {
    if (!enabled || hiddenPage) return;
    const media = snapshot();
    const now = Date.now();
    const key = media ? JSON.stringify([media.videoId, media.title, media.channel, media.visible, media.duration, media.rate]) : 'none';
    const drift = media ? Math.abs(media.position - (lastPosition + (now - lastSentAt) / 1000 * lastRate)) : 0;
    if (!force && key === lastKey && (!media || (drift < 3 && now - lastSentAt < 8000))) return;
    lastSentAt = now;
    lastKey = key;
    lastPosition = media?.position || 0;
    lastRate = media?.rate || 1;
    send(media);
  }
  function schedule() {
    if (!enabled || hiddenPage) return;
    clearTimeout(timer);
    timer = setTimeout(() => publish(), 180);
  }
  for (const name of ['playing', 'pause', 'ended', 'seeked', 'ratechange', 'loadedmetadata', 'emptied', 'yt-navigate-finish']) {
    document.addEventListener(name, schedule, true);
  }
  document.addEventListener('visibilitychange', () => publish(true));
  window.addEventListener('pagehide', () => {
    hiddenPage = true;
    clearTimeout(timer);
    if (enabled) send(null);
  });
  window.addEventListener('pageshow', () => { hiddenPage = false; publish(true); });

  function apply(enabledNow) {
    clearInterval(heartbeat);
    enabled = enabledNow === true;
    if (enabled) {
      publish(true);
      heartbeat = setInterval(() => publish(), 2000);
    }
  }
  chrome.storage.onChanged.addListener((changes, area) => {
    // Display language belongs to the popup. It must not trigger a new playback event.
    if (area !== 'local' || !['enabled','links','listening','inlineIcon'].some(k => k in changes)) return;
    apply(changes.enabled ? changes.enabled.newValue : enabled);
  });
  chrome.storage.local.get('enabled').then(prefs => apply(prefs.enabled)).catch(() => {});
})();
