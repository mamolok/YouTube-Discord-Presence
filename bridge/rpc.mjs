import net from 'node:net';
import { randomUUID } from 'node:crypto';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { EventEmitter } from 'node:events';

const MAX_FRAME = 1024 * 1024;
export function encode(op, payload) {
  const body = Buffer.from(JSON.stringify(payload));
  const header = Buffer.alloc(8);
  header.writeUInt32LE(op, 0);
  header.writeUInt32LE(body.length, 4);
  return Buffer.concat([header, body]);
}

export class Decoder {
  data = Buffer.alloc(0);
  push(chunk) {
    this.data = Buffer.concat([this.data, chunk]);
    const frames = [];
    while (this.data.length >= 8) {
      const op = this.data.readUInt32LE(0);
      const len = this.data.readUInt32LE(4);
      if (len > MAX_FRAME) throw new Error('RPC frame too large');
      if (this.data.length < 8 + len) break;
      const payload = JSON.parse(this.data.subarray(8, 8 + len).toString('utf8'));
      this.data = this.data.subarray(8 + len);
      frames.push({ op, payload });
    }
    return frames;
  }
}

export function ipcPaths(platform = process.platform) {
  if (platform === 'win32') return Array.from({ length: 10 }, (_, i) => '\\\\.\\pipe\\discord-ipc-' + i);
  const root = process.env.XDG_RUNTIME_DIR || process.env.TMPDIR || process.env.TMP || process.env.TEMP || tmpdir();
  return Array.from({ length: 10 }, (_, i) => path.join(root, 'discord-ipc-' + i));
}

export class DiscordRpc extends EventEmitter {
  constructor(clientId, paths = ipcPaths()) {
    super();
    this.clientId = clientId;
    this.paths = paths;
    this.socket = null;
    this.ready = false;
    this.pending = new Map();
    this.connecting = false;
  }

  async connect() {
    if (this.ready || this.connecting) return this.ready;
    this.connecting = true;
    try {
      for (const target of this.paths) {
        try { await this.connectOne(target); return true; } catch { /* Try next IPC pipe. */ }
      }
      return false;
    } finally { this.connecting = false; }
  }

  connectOne(target) {
    return new Promise((resolve, reject) => {
      const socket = net.createConnection(target);
      const decoder = new Decoder();
      this.socket = socket;
      const timer = setTimeout(() => socket.destroy(new Error('Discord handshake timeout')), 1200);
      let done = false;
      const fail = error => {
        clearTimeout(timer);
        if (!done) { done = true; reject(error); }
        if (this.socket === socket) {
          this.ready = false;
          this.socket = null;
          for (const p of this.pending.values()) { clearTimeout(p.timer); p.reject(error); }
          this.pending.clear();
        }
      };
      socket.on('error', error => { fail(error); socket.destroy(); });
      socket.on('close', () => fail(new Error('Discord disconnected')));
      socket.on('connect', () => socket.write(encode(0, { v: 1, client_id: this.clientId })));
      socket.on('data', data => {
        try {
          for (const { op, payload } of decoder.push(data)) {
            if (op === 3) socket.write(encode(4, payload));
            else if (op === 2) socket.destroy(new Error('Discord closed RPC'));
            else if (op === 1 && payload.evt === 'READY' && !done) {
              clearTimeout(timer);
              done = true;
              this.ready = true;
              resolve();
            } else if (op === 1 && payload.nonce && this.pending.has(payload.nonce)) {
              const p = this.pending.get(payload.nonce);
              this.pending.delete(payload.nonce);
              clearTimeout(p.timer);
              if (payload.evt === 'ERROR') p.reject(new Error('Discord rejected activity'));
              else p.resolve(payload.data);
            }
          }
        } catch (error) { socket.destroy(error); }
      });
    });
  }

  setActivity(activity) {
    if (!this.ready || !this.socket) return Promise.reject(new Error('Discord not connected'));
    const nonce = randomUUID();
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(nonce);
        this.socket?.destroy();
        reject(new Error('Discord RPC timeout'));
      }, 5000);
      this.pending.set(nonce, { resolve, reject, timer });
      this.socket.write(encode(1, { cmd: 'SET_ACTIVITY', args: { pid: process.pid, activity }, nonce }));
    });
  }

  close() { this.socket?.destroy(); }
}
