// Aglit World server — ws.mjs
// A small RFC 6455 server on top of node:http's 'upgrade' event. No extensions (so any RSV bit is an error), strict
// about masking, length encoding, fragmentation, close codes and UTF-8, and it never buffers more than one message.
import { createHash } from 'node:crypto';

const GUID = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';
const OP = { CONT: 0, TEXT: 1, BIN: 2, CLOSE: 8, PING: 9, PONG: 10 };
const utf8 = new TextDecoder('utf-8', { fatal: true });
const EMPTY = Buffer.alloc(0);

/** Close codes a peer may legally put on the wire (RFC 6455 section 7.4). */
const legalClose = (c) => (c >= 1000 && c <= 1014 && c !== 1004 && c !== 1005 && c !== 1006) || (c >= 3000 && c <= 4999);

/** Refuse an upgrade with a plain HTTP answer. */
export function refuse(socket, status, text, headers = {}) {
  if (socket.destroyed) return;
  const body = Buffer.from(text + '\n');
  const extra = Object.entries(headers).map(([k, v]) => k + ': ' + v + '\r\n').join('');
  socket.on('error', () => {});
  socket.end(Buffer.concat([Buffer.from('HTTP/1.1 ' + status + '\r\nContent-Type: text/plain; charset=utf-8\r\nContent-Length: ' + body.length +
    '\r\nConnection: close\r\n' + extra + '\r\n'), body]));
  setTimeout(() => socket.destroy(), 1000).unref();
}

/** Check the opening handshake. Returns the accept key, or null after answering the peer. */
export function handshake(req, socket) {
  const h = req.headers, key = h['sec-websocket-key'];
  if (req.method !== 'GET' || (h.upgrade || '').toLowerCase() !== 'websocket' || !(h.connection || '').toLowerCase().split(/\s*,\s*/).includes('upgrade')) {
    refuse(socket, '400 Bad Request', 'This address speaks WebSocket.'); return null;
  }
  if (h['sec-websocket-version'] !== '13') { refuse(socket, '426 Upgrade Required', 'WebSocket version 13 only.', { 'Sec-WebSocket-Version': '13' }); return null; }
  if (typeof key !== 'string' || !/^[A-Za-z0-9+/]{22}==$/.test(key)) { refuse(socket, '400 Bad Request', 'Bad WebSocket key.'); return null; }
  return createHash('sha1').update(key + GUID).digest('base64');
}

/**
 * One open connection. Assign onMessage(data: string | Buffer), onClose(code) and optionally onFrame(opcode) -> false to drop the peer.
 * Handlers may throw: the connection is closed with 1011 and onError is told, nothing else is affected.
 */
export class Peer {
  constructor(socket, accept, head, { maxMessage, maxFrames = 64 } = {}) {
    this.socket = socket; this.max = maxMessage; this.maxFrames = maxFrames;
    this.open = true; this.closed = false; this.code = 1006;
    this.onMessage = null; this.onClose = null; this.onError = null; this.onFrame = null;
    this.lastSeen = Date.now(); this.rtt = 0; this.pingAt = 0;
    this.bytesIn = 0; this.bytesOut = 0; this.framesOut = 0;
    this.chunks = []; this.have = 0; this.need = 2; this.head = null; this.h0 = null;   // need = bytes the next step waits for
    this.parts = []; this.partBytes = 0; this.kind = 0;          // fragmented message being collected
    socket.setTimeout(0); socket.setNoDelay(true);
    socket.on('data', (b) => this.feed(b));
    socket.on('error', () => socket.destroy());
    socket.on('end', () => { if (!socket.writableEnded) socket.end(); });
    socket.on('close', () => this.finish());
    socket.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ' + accept + '\r\n\r\n');
    // What arrived together with the handshake is read after the caller has set its handlers.
    if (head && head.length) queueMicrotask(() => this.feed(head));
  }

  finish() {
    if (this.closed) return;
    this.closed = true; this.open = false;
    clearTimeout(this.killT);
    this.chunks.length = 0; this.parts.length = 0;
    if (this.onClose) { try { this.onClose(this.code); } catch (err) { if (this.onError) this.onError(err); } }
  }

  // ---- reading -------------------------------------------------------------------------------------------------------
  /** Take n bytes off the front of what has arrived (n <= this.have). */
  take(n) {
    this.have -= n;
    if (n === 0) return EMPTY;
    const first = this.chunks[0];
    if (first.length === n) { this.chunks.shift(); return first; }
    if (first.length > n) { this.chunks[0] = first.subarray(n); return first.subarray(0, n); }
    const out = Buffer.allocUnsafe(n);
    let o = 0;
    while (o < n) {
      const c = this.chunks[0], k = Math.min(c.length, n - o);
      c.copy(out, o, 0, k); o += k;
      if (k === c.length) this.chunks.shift(); else this.chunks[0] = c.subarray(k);
    }
    return out;
  }

  feed(buf) {
    if (!this.open) return;                 // closing: whatever still arrives is thrown away
    this.bytesIn += buf.length;
    this.chunks.push(buf); this.have += buf.length;
    while (this.open && this.have >= this.need) {
      if (!this.head) { this.readHead(); continue; }
      const h = this.head, body = Buffer.from(this.take(h.len));      // own copy: it is unmasked in place and may be kept
      this.head = null; this.need = 2;
      const m = h.mask;
      for (let i = 0; i < body.length; i++) body[i] ^= m[i & 3];
      this.frame(h.fin, h.op, body);
    }
  }

  readHead() {
    // two bytes first, then exactly as many more as they promise
    if (this.need === 2) {
      const b = this.take(2), op = b[0] & 15, len7 = b[1] & 127;
      this.h0 = { fin: (b[0] & 128) !== 0, op, len7 };
      if (b[0] & 0x70) return this.close(1002, 'Reserved bits set');
      if (op > 10 || (op > 2 && op < 8)) return this.close(1002, 'Unknown opcode');
      if (!(b[1] & 128)) return this.close(1002, 'Frames must be masked');
      if (op >= 8 && (!this.h0.fin || len7 > 125)) return this.close(1002, 'Bad control frame');
      if (this.onFrame && this.onFrame(op) === false) return this.close(1008, 'Too many messages');
      if (!this.open) return undefined;
      this.need = 4 + (len7 === 126 ? 2 : len7 === 127 ? 8 : 0);
      return undefined;
    }
    const b = this.take(this.need), h = this.h0;
    let len = h.len7;
    if (len === 126) { len = b.readUInt16BE(0); if (len < 126) return this.close(1002, 'Length not minimal'); }
    else if (len === 127) {
      if (b[0] & 128) return this.close(1002, 'Bad length');
      const big = b.readBigUInt64BE(0);
      if (big < 65536n) return this.close(1002, 'Length not minimal');
      len = big > BigInt(Number.MAX_SAFE_INTEGER) ? Infinity : Number(big);
    }
    if (h.op < 8 && len + this.partBytes > this.max) return this.close(1009, 'Message too big');   // refused before a byte of it is stored
    this.head = { fin: h.fin, op: h.op, len, mask: Buffer.from(b.subarray(b.length - 4)) };
    this.need = len;
    return undefined;
  }

  frame(fin, op, body) {
    this.lastSeen = Date.now();
    if (op === OP.PING) { this.write(OP.PONG, body); return; }
    if (op === OP.PONG) { if (this.pingAt) { this.rtt = Date.now() - this.pingAt; this.pingAt = 0; } return; }
    if (op === OP.CLOSE) { this.peerClosed(body); return; }
    if (op === OP.CONT) { if (!this.kind) { this.close(1002, 'Nothing to continue'); return; } }
    else { if (this.kind) { this.close(1002, 'Message interrupted'); return; } this.kind = op; }
    if (body.length || !fin) { this.parts.push(body); this.partBytes += body.length; }
    if (this.parts.length > this.maxFrames) { this.close(1008, 'Too many fragments'); return; }
    if (!fin) return;
    const whole = this.parts.length === 1 ? this.parts[0] : Buffer.concat(this.parts), kind = this.kind;
    this.parts = []; this.partBytes = 0; this.kind = 0;
    let data = whole;
    if (kind === OP.TEXT) { try { data = utf8.decode(whole); } catch { this.close(1007, 'Text is not UTF-8'); return; } }
    if (this.onMessage) { try { this.onMessage(data); } catch (err) { if (this.onError) this.onError(err); this.close(1011, 'Server error'); } }
  }

  peerClosed(body) {
    let code = 1005;
    if (body.length === 1) { this.close(1002, 'Bad close frame'); return; }
    if (body.length >= 2) {
      code = body.readUInt16BE(0);
      if (!legalClose(code)) { this.close(1002, 'Bad close code'); return; }
      try { utf8.decode(body.subarray(2)); } catch { this.close(1007, 'Close reason is not UTF-8'); return; }
    }
    this.close(code === 1005 ? 1000 : code, '', code);
  }

  // ---- writing -------------------------------------------------------------------------------------------------------
  /** Bytes waiting in this process because the peer reads too slowly. */
  get backlog() { return this.socket.writableLength; }

  write(op, payload) {
    if (this.closed || this.socket.destroyed || this.socket.writableEnded) return false;
    const n = payload.length, head = Buffer.allocUnsafe(n < 126 ? 2 : n < 65536 ? 4 : 10);
    head[0] = 128 | op;
    if (n < 126) head[1] = n;
    else if (n < 65536) { head[1] = 126; head.writeUInt16BE(n, 2); }
    else { head[1] = 127; head.writeBigUInt64BE(BigInt(n), 2); }
    this.bytesOut += head.length + n; this.framesOut++;
    this.socket.cork(); this.socket.write(head); if (n) this.socket.write(payload); this.socket.uncork();
    return true;
  }
  /** string -> text frame, ArrayBuffer / Uint8Array -> binary frame. */
  send(data) {
    if (!this.open) return false;
    if (typeof data === 'string') return this.write(OP.TEXT, Buffer.from(data));
    return this.write(OP.BIN, data instanceof ArrayBuffer ? Buffer.from(data) : Buffer.from(data.buffer, data.byteOffset, data.byteLength));
  }
  ping() { if (this.open && !this.pingAt) { this.pingAt = Date.now(); this.write(OP.PING, EMPTY); } }

  /** Send a close frame and hang up; `seen` is the code onClose reports (default: the one sent). */
  close(code = 1000, reason = '', seen = code) {
    if (!this.open) return;
    this.open = false; this.code = seen;
    const text = Buffer.from(reason).subarray(0, 120), body = Buffer.allocUnsafe(2 + text.length);
    body.writeUInt16BE(code, 0); text.copy(body, 2);
    this.write(OP.CLOSE, body);
    this.chunks.length = 0; this.have = 0; this.parts.length = 0;
    this.socket.end();
    this.killT = setTimeout(() => this.socket.destroy(), 1500);   // a peer that never hangs up is cut off
    this.killT.unref();
    // the game learns about it now, not when the TCP connection is finally gone
    const cb = this.onClose; this.onClose = null;
    if (cb) { try { cb(this.code); } catch (err) { if (this.onError) this.onError(err); } }
  }
  terminate() { this.socket.destroy(); }
}
