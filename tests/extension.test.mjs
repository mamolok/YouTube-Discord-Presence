import assert from 'node:assert/strict';
import test from 'node:test';
import vm from 'node:vm';
import { readFile } from 'node:fs/promises';
import { extensionId, checkConfig } from '../bridge/config.mjs';
import { PlaybackStore, createActivity } from '../bridge/activity.mjs';

const source = file => readFile(new URL('../extension/' + file, import.meta.url), 'utf8');
const manifest = JSON.parse(await source('manifest.json'));
const id = extensionId(manifest.key);
const origin = 'chrome-extension://' + id;
const media = {
  platform: 'youtube', videoId: 'YOUTUBE0001', title: 'เพลงภาษาไทย', channel: 'ทดสอบ',
  position: 10, duration: 180, rate: 1, visible: true
};

test('Manifest V3, stable ID, no web access to pairing or private browsing', async () => {
  assert.equal(manifest.manifest_version, 3);
  assert.equal(manifest.version, JSON.parse(await source('../package.json')).version);
  assert.match(id, /^[a-p]{32}$/);
  assert.equal(manifest.incognito, 'not_allowed');
  assert.deepEqual(manifest.permissions, ['storage']);
  assert.deepEqual(manifest.host_permissions, ['http://127.0.0.1/*']);
  assert.deepEqual(manifest.content_scripts[0].matches, ['https://www.youtube.com/*','https://music.youtube.com/*']);
  assert.equal(manifest.web_accessible_resources, undefined);
  assert.ok(manifest.description.length <= 132);
  for (const [size, file] of Object.entries(manifest.icons)) {
    const buf = await readFile(new URL('../extension/' + file, import.meta.url));
    assert.equal(buf.readUInt32BE(16), Number(size));
    assert.equal(buf.readUInt32BE(20), Number(size));
  }
});

test('Application ID must stay a decimal string and pairing key must be well formed', () => {
  const config = {clientId:'1234567890123456789',token:'7'.repeat(64)};
  assert.ok(checkConfig(config));
  for (const clientId of [Number(config.clientId),'1234','a secret',null,'0'.repeat(18)]) {
    assert.equal(checkConfig({...config, clientId}),false);
  }
  assert.equal(checkConfig({...config,token:'invalid'}),false);
});

test('Platform name is present by default while covers and links are opt-in', () => {
  const store = new PlaybackStore();
  store.set({tabId: 1, media});
  const activity = createActivity(store.select());
  assert.equal(activity.details, media.title);
  assert.equal(activity.name, 'YouTube');
  assert.equal(activity.status_display_type, 0);
  assert.equal(activity.assets,undefined);
  assert.equal(activity.buttons,undefined);
  assert.ok(!JSON.stringify(activity).includes(media.videoId));
  store.set({tabId: 1, media:{...media,links:true,listening:true,rate:2}});
  const song = createActivity(store.select());
  assert.equal(song.type,2);
  assert.equal(song.buttons[0].url,'https://www.youtube.com/watch?v=YOUTUBE0001');
  assert.equal(song.timestamps.end-song.timestamps.start,90);
  assert.equal(createActivity(store.select(),'text').buttons,undefined);
});

test('One-character titles are usable. Long Thai titles end at a grapheme boundary', () => {
  const store = new PlaybackStore();
  store.set({tabId:1,media:{...media,title:'A'}});
  assert.ok(createActivity(store.select()).details.startsWith('A'));
  store.set({tabId:1,media:{...media,title:'a'.repeat(124)+'ก้'}});
  assert.equal(createActivity(store.select()).details,'a'.repeat(124));
});

test('Heartbeats from other tabs never take over a tie', () => {
  const store = new PlaybackStore();
  store.set({tabId:1,media},100);
  store.set({tabId:2,media:{...media,title:'New track'}},100);
  store.set({tabId:1,media},110);
  assert.equal(store.select(111).media.title,'New track');
});

async function worker() {
  let message, removed;
  const requests = [], prefs = {};
  const chrome = {
    runtime: { id, getURL: file => origin+'/'+file, onMessage: {addListener: fn=>{message=fn}} },
    storage: { local: {get: async defaults=>({...defaults,...prefs}),set: async changes=>Object.assign(prefs,changes)} },
    tabs: {onRemoved: {addListener:fn=>{removed=fn}}}
  };
  async function fetch(url, options) {
    if (url===origin+'/local-pairing.json') return Response.json({token:'2'.repeat(64)});
    assert.equal(options.headers.Authorization,'Bearer '+'2'.repeat(64));
    assert.equal(options.redirect,'error');
    requests.push({url,body:JSON.parse(options.body)});
    return Response.json({discordConnected:true});
  }
  vm.runInNewContext(await source('background.js'), {chrome, fetch, URL, AbortSignal});
  function send(msg, sender = {id, url:origin+'/popup.html'}) {
    return new Promise(resolve=>{ if(!message(msg,sender,resolve)) resolve('ignored') });
  }
  return {send,removed,requests,prefs};
}
const yt = {id, tab:{id:5,incognito:false},frameId:0,url:'https://www.youtube.com/watch?v=YOUTUBE0001'};
const event = {kind:'playback',media};

test('Subframes, private tabs, other origins and non-popup settings are ignored',async()=>{
  const {send,requests,prefs} = await worker();
  for(const override of [{frameId:1},{tab:{id:5,incognito:true}},{id:'other'},{url:'https://www.youtube.com.example.net/'},{url:'https://www.youtube.com:8123/'}]) {
    assert.equal(await send(event,{...yt,...override}),'ignored');
  }
  assert.equal(await send({kind:'settings',enabled:true},yt),'ignored');
  assert.deepEqual(prefs,{});
  await send(event,yt);
  assert.deepEqual(requests,[]);
});

test('Settings, close, reset, opt-out and preference enforcement in service worker',async()=>{
  const {send,requests,removed,prefs}=await worker();
  await send({kind:'settings',enabled:true});
  await send({kind:'playback',media:{...media,links:true,platform:'music'}},yt);
  assert.equal(requests.at(-1).body.media.links,false);
  assert.equal(requests.at(-1).body.media.platform,'youtube');
  assert.equal(requests.at(-1).body.tabId,5);
  assert.equal(prefs.token,undefined);
  removed(6);
  removed(5);
  await send({kind:'status'});
  assert.deepEqual(requests.at(-2).body,{tabId:5,media:null});
  assert.equal(requests.filter(r=>r.body.tabId===6).length,0);
  await send({kind:'settings',enabled:true,links:true,listening:true});
  await send(event,yt);
  assert.equal(requests.at(-1).body.media.links,true);
  assert.equal(requests.at(-1).body.media.listening,true);
  await send({kind:'settings',enabled:false});
  assert.ok(requests.at(-2).url.endsWith('/v1/reset'));
  const count=requests.length;
  await send(event,yt);
  assert.equal(requests.length,count);
});

test('Widescreen cover opens the current video on the right service and follows changes', () => {
  const store = new PlaybackStore();
  for (const [platform, videoId, host] of [
    ['youtube', '12345678901', 'www.youtube.com'],
    ['youtube', 'ABCDEFGHIJK', 'www.youtube.com'],
    ['music', 'qwertyuiop1', 'music.youtube.com']
  ]) {
    store.set({ tabId: 1, media: {...media, platform, videoId, listening:true, links:true, large_url:'https://example.com/'} });
    const activity = createActivity(store.select());
    assert.equal(activity.assets.large_url, 'https://' + host + '/watch?v=' + videoId);
    assert.equal(activity.assets.large_url, activity.buttons[0].url);
    assert.equal(activity.assets.large_image, 'https://i.ytimg.com/vi/' + videoId + '/mqdefault.jpg');
    assert.equal(createActivity(store.select(), 'text').assets, undefined);
    assert.equal(createActivity(store.select(), 'basic').assets, undefined);
    store.set({ tabId: 1, media: {...media, platform, videoId, links:false} });
    assert.ok(!JSON.stringify(createActivity(store.select())).includes(videoId));
  }
});

test('Only popup preferences can change the service icon style',async()=>{
  const {send,requests}=await worker();
  const options={kind:'settings',enabled:true,links:true};
  await send(options);
  await send({kind:'playback',media:{...media,inlineIcon:true}},yt);
  assert.equal(requests.at(-1).body.media.inlineIcon,false);
  await send({...options,inlineIcon:true});
  assert.ok(requests.at(-2).url.endsWith('/v1/reset'));
  await send(event,yt);
  assert.equal(requests.at(-1).body.media.inlineIcon,true);
  assert.equal(requests.at(-1).body.media.links,true);
});

test('Mood comes from local preferences and changes without resetting playback',async()=>{
  const {send,prefs,requests}=await worker();
  await send({kind:'settings',enabled:true,links:true});
  prefs.mood='😊';
  assert.equal(await send({kind:'mood'},yt),'ignored');
  await send({kind:'mood'});
  assert.ok(requests.at(-2).url.endsWith('/v1/mood'));
  assert.equal(requests.at(-2).body.mood,'😊');
  for (const videoId of ['AAAAAAAAAAA','BBBBBBBBBBB']) {
    await send({kind:'playback',media:{...media,videoId,mood:'🔥'}},yt);
    assert.equal(requests.at(-1).body.media.mood,'😊');
  }
  assert.equal(requests.some(r=>r.url.endsWith('/v1/reset')),false);
});

test('A stored Hide icon preference is sent immediately and on later tracks',async()=>{
  const {send,prefs,requests}=await worker();
  await send({kind:'settings',enabled:true,links:true});
  prefs.mood='no_icon';
  await send({kind:'mood'});
  assert.ok(requests.at(-2).url.endsWith('/v1/mood'));
  assert.equal(requests.at(-2).body.mood,'no_icon');
  for (const videoId of ['AAAAAAAAAAA','BBBBBBBBBBB']) {
    await send({kind:'playback',media:{...media,videoId,mood:'😊'}},yt);
    assert.equal(requests.at(-1).body.media.mood,'no_icon');
  }
  assert.equal(requests.some(r=>r.url.endsWith('/v1/reset')),false);
});
