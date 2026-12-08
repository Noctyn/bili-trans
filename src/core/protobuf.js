/**
 * Minimal pure-JS Protobuf & gRPC wire codec for Bilibili Reply Translate API
 * (`bilibili.main.community.reply.v1.Reply/TranslateReply`).
 * Preserves full 64-bit rpid precision via BigInt -> string conversion.
 */

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();

export function pbVarint(n) {
  let v = BigInt(n);
  const out = [];
  while (true) {
    const b = Number(v & 0x7fn);
    v >>= 7n;
    if (v > 0n) {
      out.push(b | 0x80);
    } else {
      out.push(b);
      break;
    }
  }
  return new Uint8Array(out);
}

export function pbConcat(...parts) {
  const total = parts.reduce((acc, p) => acc + p.length, 0);
  const out = new Uint8Array(total);
  let off = 0;
  for (const p of parts) {
    out.set(p, off);
    off += p.length;
  }
  return out;
}

export function pbBytes(fieldNo, bytes) {
  return pbConcat(pbVarint((fieldNo << 3) | 2), pbVarint(bytes.length), bytes);
}

export function pbStr(fieldNo, str) {
  return pbBytes(fieldNo, textEncoder.encode(str));
}

export function pbInt(fieldNo, val) {
  return pbConcat(pbVarint((fieldNo << 3) | 0), pbVarint(val));
}

export function bytesToBase64(bytes) {
  let bin = '';
  for (let i = 0; i < bytes.length; i++) {
    bin += String.fromCharCode(bytes[i]);
  }
  return btoa(bin);
}

/**
 * Frame a protobuf payload into a gRPC message (5-byte prefix: 0x00 + 4-byte BE length).
 * @param {Uint8Array} payload
 * @returns {Uint8Array}
 */
export function grpcFrame(payload) {
  const framed = new Uint8Array(5 + payload.length);
  framed[0] = 0;
  new DataView(framed.buffer).setUint32(1, payload.length, false);
  framed.set(payload, 5);
  return framed;
}

function readVarint(buf, offset) {
  let res = 0n;
  let shift = 0n;
  let i = offset;
  while (i < buf.length) {
    const b = buf[i++];
    res |= BigInt(b & 0x7f) << shift;
    if ((b & 0x80) === 0) return [res, i];
    shift += 7n;
  }
  throw new Error('Truncated varint');
}

/**
 * Parse raw protobuf fields into a list of { fieldNo, wireType, value }.
 * @param {Uint8Array} buf
 * @returns {Array<{ fieldNo: number, wireType: number, value: bigint | Uint8Array }>}
 */
export function pbDecodeFields(buf) {
  const fields = [];
  let i = 0;
  while (i < buf.length) {
    const [tag, nextI] = readVarint(buf, i);
    i = nextI;
    const fieldNo = Number(tag >> 3n);
    const wireType = Number(tag & 7n);
    if (wireType === 0) {
      const [val, n] = readVarint(buf, i);
      fields.push({ fieldNo, wireType, value: val });
      i = n;
    } else if (wireType === 1) {
      if (i + 8 > buf.length) break;
      fields.push({ fieldNo, wireType, value: buf.subarray(i, i + 8) });
      i += 8;
    } else if (wireType === 2) {
      const [len, n] = readVarint(buf, i);
      const end = n + Number(len);
      if (end > buf.length) break;
      fields.push({ fieldNo, wireType, value: buf.subarray(n, end) });
      i = end;
    } else if (wireType === 5) {
      if (i + 4 > buf.length) break;
      fields.push({ fieldNo, wireType, value: buf.subarray(i, i + 4) });
      i += 4;
    } else {
      break;
    }
  }
  return fields;
}

/**
 * Unwrap a 5-byte framed gRPC response payload.
 * Supports compression flag 0 (raw) and flag 1 (gzip via DecompressionStream).
 * @param {ArrayBuffer | Uint8Array} rawBuffer
 * @returns {Promise<Uint8Array | null>}
 */
export async function unwrapGrpcPayload(rawBuffer) {
  if (!rawBuffer) return null;
  const raw = rawBuffer instanceof Uint8Array ? rawBuffer : new Uint8Array(rawBuffer);
  if (raw.length < 5) return null;
  const compressed = raw[0];
  const msgLen = new DataView(raw.buffer, raw.byteOffset, raw.byteLength).getUint32(1, false);
  if (5 + msgLen > raw.length) return null;
  const payload = raw.subarray(5, 5 + msgLen);
  if (compressed === 0) {
    return payload;
  }
  if (compressed === 1 && typeof DecompressionStream !== 'undefined') {
    const ds = new DecompressionStream('gzip');
    const stream = new Blob([payload]).stream().pipeThrough(ds);
    const ab = await new Response(stream).arrayBuffer();
    return new Uint8Array(ab);
  }
  return null;
}

/**
 * Encode `bilibili.main.community.reply.v1.TranslateReplyReq`.
 * Fields:
 *   1: int64 type
 *   2: int64 oid
 *   3: packed repeated int64 rpids
 * @param {{ type: number | string | bigint, oid: number | string | bigint, rpids: Array<number | string | bigint> }} req
 * @returns {Uint8Array}
 */
export function encodeTranslateReplyReq({ type, oid, rpids }) {
  const packedRpids = pbConcat(...rpids.map((id) => pbVarint(BigInt(id))));
  return pbConcat(
    pbInt(1, BigInt(type)),
    pbInt(2, BigInt(oid)),
    pbBytes(3, packedRpids)
  );
}

/**
 * Decode `bilibili.main.community.reply.v1.TranslateReplyResp` bytes.
 * Returns Map<rpidStr, { rpid, originalText, translatedText, translationSwitch }>.
 * @param {Uint8Array} msgBytes
 * @returns {Map<string, { rpid: string, originalText: string, translatedText: string, translationSwitch: number }>}
 */
export function decodeTranslateReplyResp(msgBytes) {
  const result = new Map();
  if (!msgBytes || msgBytes.length === 0) return result;

  const topFields = pbDecodeFields(msgBytes);
  for (const tf of topFields) {
    // field 1: map<int64, ReplyInfo> translated_replies
    if (tf.fieldNo !== 1 || tf.wireType !== 2) continue;
    const entryFields = pbDecodeFields(tf.value);
    const keyField = entryFields.find((f) => f.fieldNo === 1 && f.wireType === 0);
    const valField = entryFields.find((f) => f.fieldNo === 2 && f.wireType === 2);
    if (!keyField || !valField) continue;

    const rpid = BigInt.asUintN(64, keyField.value).toString();
    const replyFields = pbDecodeFields(valField.value);

    let originalText = '';
    let translatedText = '';
    let translationSwitch = 0;

    for (const rf of replyFields) {
      if (rf.fieldNo === 12 && rf.wireType === 2) {
        // Content content = 12
        const cf = pbDecodeFields(rf.value);
        const msgF = cf.find((f) => f.fieldNo === 1 && f.wireType === 2);
        if (msgF) originalText = textDecoder.decode(msgF.value);
      } else if (rf.fieldNo === 17 && rf.wireType === 2) {
        // Content translated_content = 17
        const cf = pbDecodeFields(rf.value);
        const msgF = cf.find((f) => f.fieldNo === 1 && f.wireType === 2);
        if (msgF) translatedText = textDecoder.decode(msgF.value);
      } else if (rf.fieldNo === 14 && rf.wireType === 2) {
        // ReplyControl reply_control = 14 -> translation_switch = 37
        const rcf = pbDecodeFields(rf.value);
        const tsF = rcf.find((f) => f.fieldNo === 37 && f.wireType === 0);
        if (tsF) translationSwitch = Number(tsF.value);
      }
    }

    result.set(rpid, {
      rpid,
      originalText,
      translatedText,
      translationSwitch,
    });
  }

  return result;
}
