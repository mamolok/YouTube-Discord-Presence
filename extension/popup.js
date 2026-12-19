const byId = id => document.getElementById(id);
const enabled = byId('enabled'), links = byId('links'), listening = byId('listening');
const controls = byId('controls');
const picker = byId('languages'), opener = byId('language');
const browserLanguage = chrome.i18n?.getUILanguage?.() || navigator.language;
const detected = resolveLanguage('auto', browserLanguage);
let strings = catalog[detected];
let latest;
let savingLanguage = 0;
const seconds = v => {
  const value = Math.max(0, Math.floor(v));
  const mm = String(Math.floor(value / 60) % 60);
  return (value >= 3600 ? Math.floor(value/3600) + ':' + mm.padStart(2, '0') : mm) + ':' + String(value % 60).padStart(2, '0');
};

function showLanguage(preference) {
  const selected = Object.hasOwn(catalog, preference) ? preference : 'auto';
  const lang = resolveLanguage(selected, browserLanguage);
  strings = catalog[lang];
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  for (const item of document.querySelectorAll('[data-msg]')) item.textContent = strings[item.dataset.msg];
  for (const item of document.querySelectorAll('[data-label]')) item.setAttribute('aria-label',strings[item.dataset.label]);
  for (const item of picker.querySelectorAll('[data-lang]')) {
    item.setAttribute('aria-pressed',String(item.dataset.lang === selected));
  }
  opener.title = strings.language + ' · ' + strings.native;
  opener.setAttribute('aria-label',opener.title);
  byId('badge').textContent = strings.checking;
  showIconOptions();
  if (latest !== undefined) render(latest);
}

byId('detected').textContent = catalog[detected].native;
byId('detected').lang = detected;
for (const [code, pack] of Object.entries(catalog)) {
  const option = document.createElement('button');
  option.type = 'button';
  option.lang = code;
  option.dataset.lang = code;
  const name = document.createElement('bdi');
  name.textContent = pack.native;
  option.append(name);
  byId('languageList').append(option);
}
picker.addEventListener('click',async event => {
  const button = event.target.closest('button[data-lang]');
  if (!button) return;
  const language = button.dataset.lang;
  const revision = ++savingLanguage;
  picker.hidePopover();
  showLanguage(language);
  opener.focus({ preventScroll:true });
  byId('saveError').hidden = true;
  // Store this independently: no bridge call, no reset, no changes to sharing.
  try { await chrome.storage.local.set({language}); }
  catch { if (savingLanguage === revision) byId('saveError').hidden = false; }
});

function render(result) {
  latest = result;
  const info = result?.status;
  const connected = info?.discordConnected;
  const playing = enabled.checked && info?.playing;
  const badge = byId('badge');
  badge.dataset.kind = connected && !info.error ? 'ready' : 'issue';
  const status = !info ? strings.offline : info.error ? strings.failed : connected ? strings.connected : strings.wait;
  if (badge.textContent !== status) badge.textContent = status;
  const notice = byId('notice');
  const code = ['pair','start','mismatch','refresh'].includes(result?.error) ? result.error : 'reopen';
  const message = !info ? strings[code] : !connected ? strings.signIn :
    info.error ? strings.rejected :
    info.mode === 'cover' ? (playing && links.checked && !byId('inlineIcon').checked ? strings.fallback : '') :
    info.mode !== 'full' ? strings.textOnly : playing && !info.published ? strings.sending : '';
  if (notice.textContent !== message) notice.textContent = message;
  notice.hidden = !message;
  byId('player').dataset.kind = playing ? 'active' : 'idle';
  byId('player').classList.toggle('video', Boolean(playing && !playing.listening));
  byId('source').textContent = playing ? (playing.listening ? strings.listening : strings.watching) + '  /  ' +
    (playing.platform === 'music' ? 'YOUTUBE MUSIC' : 'YOUTUBE') : 'YOUTUBE  /  DISCORD';
  const title = byId('title');
  title.textContent = playing ? playing.title : !enabled.checked ? strings.off :
    !connected ? strings.connecting : strings.idle;
  title.title = title.textContent;
  byId('artist').textContent = playing ? playing.channel : !enabled.checked ? strings.turnOn :
    !connected ? strings.startBoth : strings.play;
  byId('artist').title = byId('artist').textContent;
  byId('time').hidden = !playing?.duration;
  if (playing?.duration) {
    const p = Math.min(playing.duration, playing.position);
    byId('position').textContent = seconds(p);
    byId('end').textContent = seconds(playing.duration);
    byId('progress').max = playing.duration;
    byId('progress').value = p;
  }
}
function showIconOptions() {
  byId('iconSetting').hidden = !links.checked;
  byId('iconHint').dir = byId('inlineIcon').checked ? 'ltr' : 'auto';
  byId('iconHint').textContent = byId('inlineIcon').checked ? '▶ YouTube  ·  ♫ YouTube Music' : strings.position;
}
let serial = 0;
async function refresh(save = false) {
  const id = ++serial;
  if (save) controls.disabled = true;
  try {
    const result = await chrome.runtime.sendMessage(save ?
      { kind:'settings', enabled:enabled.checked, links:links.checked, listening:listening.checked, inlineIcon:byId('inlineIcon').checked } :
      { kind:'status' });
    if (serial === id) render(result ?? null);
  } catch {
    if (serial === id) render(null);
  } finally {
    if (save) controls.disabled = false;
  }
}
controls.addEventListener('change', () => { showIconOptions(); refresh(true); });
showLanguage('auto');
chrome.storage.local.get({enabled:false, links:false, listening:false, inlineIcon:false, language:'auto'}).then(prefs => {
  enabled.checked = prefs.enabled;
  links.checked = prefs.links;
  byId(prefs.inlineIcon ? 'inlineIcon' : 'logoIcon').checked = true;
  byId(prefs.listening ? 'listening' : 'watching').checked = true;
  showLanguage(prefs.language);
  opener.disabled = controls.disabled = false;
  refresh();
  setInterval(() => { if (!controls.disabled && !document.hidden) refresh(); }, 1800);
}).catch(() => { opener.disabled = false; render(null); });
