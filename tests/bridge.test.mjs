import test from 'node:test';
import assert from 'node:assert/strict';
import net from 'node:net';
import { once } from 'node:events';
import { Decoder, DiscordRpc, encode, ipcPaths } from '../bridge/rpc.mjs';
import { PlaybackStore, validatePayload, createActivity } from '../bridge/activity.mjs';
import { makeServer, PORT } from '../bridge/server.mjs';

const sample = (overrides = {}) => ({
  platform: 'youtube', videoId: 'abcdefghijk', title: 'Test video', channel: 'Test channel',
  position: 20, duration: 100, rate: 1, visible: true, links: true, ...overrides
});

test('payload validation and fixed YouTube links', () => {
  assert.throws(() => validatePayload({ tabId: 1, media: sample({ videoId: 'https://example.com' }) }));
  assert.throws(() => validatePayload({ tabId: 1, media: sample({ duration: -2 }) }));
  assert.throws(() => validatePayload({ tabId: 1, media: sample({ rate: 0 }) }));
  const store = new PlaybackStore();
  store.set({ tabId: 1, media: sample({ title: 'เพลง'.repeat(100) }) }, 100000);
  const activity = createActivity(store.select(100000));
  assert.equal(activity.type, 3);
  assert.ok(Buffer.byteLength(activity.details) <= 128);
  assert.equal(activity.buttons[0].url, 'https://www.youtube.com/watch?v=abcdefghijk');
  assert.deepEqual(activity.timestamps, { start: 80, end: 180 });
});
test('music, live playback and compatibility mode', () => {
  const store = new PlaybackStore();
  store.set({ tabId: 1, media: sample({ platform: 'music', duration: null }) }, 100000);
  const e = store.select(100000);
  assert.equal(createActivity(e).type, 2);
  assert.equal(createActivity(e).timestamps, undefined);
  assert.equal(createActivity(e, 'text').assets, undefined);
  assert.equal(createActivity(e, 'basic').type, 0);
});
test('heartbeat stabilizes timestamps; seek reanchors; pause clears', () => {
  const store = new PlaybackStore();
  store.set({ tabId: 1, media: sample() }, 100000);
  store.set({ tabId: 1, media: sample({ position: 29.2 }) }, 109000);
  assert.equal(store.select(109000).anchor, 80000);
  store.set({ tabId: 1, media: sample({ position: 60 }) }, 110000);
  assert.equal(store.select(110000).anchor, 50000);
  store.set({ tabId: 1, media: null }, 111000);
  assert.equal(store.select(111000), null);
});
test('visible playback wins, closed or stale sources disappear', () => {
  const store = new PlaybackStore();
  store.set({ tabId: 1, media: sample({ visible: true }) }, 100000);
  store.set({ tabId: 2, media: sample({ videoId: 'lmnopqrstuv', visible: false }) }, 110000);
  assert.equal(store.select(111000).media.videoId, 'abcdefghijk');
  store.set({ tabId: 1, media: null }, 112000);
  assert.equal(store.select(112000).media.videoId, 'lmnopqrstuv');
  assert.equal(store.select(155001), null);
});
test('IPC decoder supports fragmented and combined frames, rejects large frame', () => {
  const d = new Decoder();
  const frame = encode(1, { evt: 'READY' });
  assert.deepEqual(d.push(frame.subarray(0, 3)), []);
  assert.deepEqual(d.push(Buffer.concat([frame.subarray(3), encode(3, { a: 1 })])), [
    { op: 1, payload: { evt: 'READY' } }, { op: 3, payload: { a: 1 } }
  ]);
  const bad = Buffer.alloc(8);
  bad.writeUInt32LE(2 ** 24, 4);
  assert.throws(() => d.push(bad));
  assert.equal(ipcPaths('win32')[0], String.raw`\\.\pipe\discord-ipc-0`);
});
test('mock Discord IPC handshake, set, clear, ping and disconnect', async () => {
  const activities = [];
  let pong = false;
  const server = net.createServer(socket => {
    const decoder = new Decoder();
    socket.on('data', chunk => {
      for (const { op, payload } of decoder.push(chunk)) {
        if (op === 0) {
          assert.deepEqual(payload, { v: 1, client_id: '123456789012345678' });
          const ready = encode(1, { evt: 'READY' });
          socket.write(ready.subarray(0, 4));
          socket.write(Buffer.concat([ready.subarray(4), encode(3, { test: true })]));
        }
        if (op === 4) pong = true;
        if (op === 1) {
          assert.equal(payload.cmd, 'SET_ACTIVITY');
          activities.push(payload.args.activity);
          socket.write(encode(1, { cmd: 'SET_ACTIVITY', nonce: payload.nonce, data: null }));
        }
      }
    });
  });
  // TCP transports the same frames without a real Discord process or OS-specific pipe.
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const target = { host: '127.0.0.1', port: server.address().port };
  const rpc = new DiscordRpc('123456789012345678', [target]);
  try {
    assert.equal(await rpc.connect(), true);
    await rpc.setActivity({ details: 'Test' });
    await rpc.setActivity(null);
    assert.deepEqual(activities, [{ details: 'Test' }, null]);
    assert.ok(pong);
  } finally {
    rpc.close();
    await new Promise(resolve => server.close(resolve));
  }
});
test('bridge rejects web origin and invalid pairing; accepts valid input and reset', async () => {
  const store = new PlaybackStore(), token = 'a'.repeat(64), extensionId = 'b'.repeat(32);
  const server = makeServer({ token, extensionId, store, status: () => ({ discordConnected: true }) });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const port = server.address().port;
  const origin = 'chrome-extension://' + extensionId;
  const request = (url, body, headers = {}) => new Promise((resolve, reject) => {
    const socket = net.createConnection({ host: '127.0.0.1', port });
    const payload = JSON.stringify(body);
    const h = { Host: '127.0.0.1:' + PORT, Origin: origin, Authorization: 'Bearer ' + token, 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(payload), Connection: 'close', ...headers };
    socket.on('connect', () => socket.write('POST ' + url + ' HTTP/1.1\r\n' + Object.entries(h).map(([k,v]) => k + ': ' + v).join('\r\n') + '\r\n\r\n' + payload));
    let data = '';
    socket.on('data', chunk => data += chunk);
    socket.on('end', () => resolve(Number(data.split(' ')[1])));
    socket.on('error', reject);
  });
  try {
    assert.equal(await request('/v1/playback', { tabId: 1, media: sample() }, { Origin: 'https://evil.example' }), 403);
    assert.equal(await request('/v1/playback', { tabId: 1, media: sample() }, { Host: 'evil.example' }), 403);
    assert.equal(await request('/v1/playback', { tabId: 1, media: sample() }, { Authorization: 'Bearer wrong' }), 401);
    assert.equal(await request('/v1/playback', { tabId: 1, media: sample({ videoId: 'wrong' }) }), 400);
    assert.equal(await request('/v1/playback', { tabId: 1, media: sample() }), 200);
    assert.ok(store.select());
    assert.equal(await request('/v1/status', {}), 200);
    assert.equal(await request('/v1/reset', {}), 200);
    assert.equal(store.select(), null);
  } finally { await new Promise(resolve => server.close(resolve)); }
});

test('The service selects the logo even when a YouTube video is in listening mode', () => {
  for (const [platform,listening,service,filename] of [
    ['youtube',false,'YouTube','youtube_64dp.png'],
    ['youtube',true,'YouTube','youtube_64dp.png'],
    ['music',false,'YouTube Music','youtube_music_64dp.png']
  ]) {
    const store = new PlaybackStore();
    store.set({tabId:7, media:sample({platform,listening,small_image:'https://example.com/bad.png'})});
    const {assets,buttons} = createActivity(store.select());
    assert.equal(assets.large_text,service);
    assert.equal(assets.small_text,service);
    assert.equal(assets.small_image,'https://www.gstatic.com/images/branding/product/1x/'+filename);
    assert.equal(assets.small_url,buttons[0].url);
    assert.equal(assets.large_url,assets.small_url);
    assert.ok(assets.large_image.includes('/abcdefghijk/'));
  }
});

test('Inline symbols and logo fallback keep the original thumbnail and link', () => {
  for (const [platform,label] of [['music','♫ YouTube Music'],['youtube','▶ YouTube']]) {
    const store = new PlaybackStore();
    store.set({tabId:1,media:sample({platform})},100000);
    const entry = store.select(100000);
    const normal = createActivity(entry);
    const withoutLogo = createActivity(entry,'cover');
    store.set({tabId:1,media:sample({platform,inlineIcon:true})},100000);
    const inline = createActivity(store.select(100000));
    assert.deepEqual(inline,withoutLogo);
    assert.equal(inline.assets.large_text,label);
    assert.equal(inline.assets.large_image,normal.assets.large_image);
    assert.deepEqual(inline.buttons,normal.buttons);
    assert.deepEqual(inline.timestamps,normal.timestamps);
    assert.ok(!Object.keys(inline.assets).some(k=>k.startsWith('small_')));
  }
});

test('With image and link sharing disabled, no icon requests or media URLs are sent',()=>{
  for (const mode of ['full','cover','text','basic']) {
    for (const inlineIcon of [true,false]) {
      const store = new PlaybackStore();
      store.set({tabId:1,media:sample({links:false,inlineIcon})});
      const activity = createActivity(store.select(),mode);
      assert.equal(activity.assets,undefined);
      assert.equal(activity.buttons,undefined);
      assert.ok(!JSON.stringify(activity).includes('https:'));
    }
  }
});
