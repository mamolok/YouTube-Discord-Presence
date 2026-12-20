import { DiscordRpc } from './rpc.mjs';
import { PlaybackStore, createActivity } from './activity.mjs';
import { makeServer, PORT } from './server.mjs';

export function startBridge(config) {
  const rpc = new DiscordRpc(config.clientId);
  const store = new PlaybackStore();
  let lastActivity = null;
  let lastConnection = false;
  let busy = false, moodPending = false;
  let stopping = false;
  let lastSend = 0;
  let mode = 'full';
  let error = null;
  let timer;
  let waiting = false;

  function status() {
    const entry = store.select();
    const m = entry?.media;
    const activity = createActivity(entry, mode);
    return {
      discordConnected: rpc.ready, mode, error,
      published: Boolean(rpc.ready && entry && JSON.stringify(activity) === lastActivity),
      playing: m ? {
        // Only disclose the thumbnail when the selected activity includes it.
        artwork: activity.assets?.large_image,
        title: m.title, channel: m.channel, listening: m.listening, platform: m.platform,
        position: Math.max(0, (Date.now() - entry.anchor) * m.rate / 1000),
        duration: m.duration, rate: m.rate
      } : null
    };
  }

  const server = makeServer({ ...config, store, status, onChange: moodChanged => {
    moodPending ||= moodChanged;
    void tick();
  } });
  server.on('error', e => {
    console.error('Cannot start the local bridge (' + e.code + '). Check if Start.cmd is already running.');
    process.exitCode = 1;
    clearInterval(timer);
    rpc.close();
  });
  server.listen(PORT, '127.0.0.1', () => {
    console.log('Bridge running locally. Keep this window open. Press Ctrl+C to quit.');
    console.log('Browser setup: Open Extensions > Manage Extensions.');
    console.log('Enable Developer mode > Load unpacked > select the "extension" folder.');
    console.log('Turn on sharing in MamoLok Presence. Refresh existing YouTube tabs.');
    timer = setInterval(() => void tick(), 2000);
    void tick();
  });

  async function tick() {
    if (busy || stopping) return;
    busy = true;
    try {
      if (!rpc.ready) {
        lastActivity = null;
        lastConnection = false;
        lastSend = 0;
        mode = 'full';
        error = null;
        if (!await rpc.connect()) {
          if (!waiting) console.log('Waiting for Discord Desktop. Open the Discord desktop app and sign in. Retrying automatically.');
          waiting = true;
          return;
        }
      }
      if (stopping) return;
      waiting = false;
      if (!lastConnection) { console.log('Discord connected.'); lastConnection = true; }
      const immediate = moodPending;
      moodPending = false;
      const entry = store.select();
      const activity = createActivity(entry, mode);
      const serialized = activity ? JSON.stringify(activity) : null;
      if (!entry) error = null;
      if (lastActivity === serialized || (!immediate && activity && Date.now() - lastSend < 5000)) return;
      try {
        await rpc.setActivity(activity);
        if (Boolean(lastActivity) !== Boolean(activity)) {
          console.log(activity ? 'Sharing playback on Discord.' : 'Activity cleared.');
        }
        lastActivity = serialized;
        lastSend = activity ? Date.now() : 0;
        error = null;
      } catch {
        if (rpc.ready && entry) {
          // Keep the working thumbnail and link if the client refuses a logo.
          if (mode === 'full' && activity.assets?.small_image) mode = 'cover';
          else if (mode === 'full' || mode === 'cover') mode = 'text';
          else if (mode === 'text') mode = 'basic';
          else error = 'rejected';
          lastSend = Date.now();
        } else error = 'disconnected';
      }
    } finally {
      busy = false;
      // A pause/disable may have arrived during an outstanding RPC call.
      if (!stopping && rpc.ready && (moodPending || (lastActivity && !store.select() && !error))) queueMicrotask(tick);
    }
  }

  async function stop() {
    if (stopping) return;
    stopping = true;
    clearInterval(timer);
    store.clear();
    server.close();
    if (rpc.ready) {
      await Promise.race([rpc.setActivity(null).catch(() => {}), new Promise(resolve => setTimeout(resolve, 1000))]);
    }
    rpc.close();
    process.exit(0);
  }
  process.on('SIGINT', stop);
  process.on('SIGTERM', stop);
}
