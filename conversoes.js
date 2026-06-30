// Codificadores de texto (UTF-8)
const enc = new TextEncoder();
const dec = new TextDecoder();

// Inteiros big-endian via DataView
function i32b(v){const b=new Uint8Array(4);new DataView(b.buffer).setInt32(0,v,false);return b}
function b2i32(a,o){return new DataView(a.buffer,a.byteOffset+o,4).getInt32(0,false)}
function i16b(v){const b=new Uint8Array(2);new DataView(b.buffer).setInt16(0,v,false);return b}
function b2i16(a,o){return new DataView(a.buffer,a.byteOffset+o,2).getInt16(0,false)}

// String ↔ campo de bytes de largura fixa (padding com zeros)
function strBytes(s,n){const e=enc.encode(s);const o=new Uint8Array(n);o.set(e.slice(0,n));return o}
function bytesStr(a,o,n){const s=a.slice(o,o+n);const z=s.indexOf(0);return dec.decode(z<0?s:s.slice(0,z))}

// Data ISO (YYYY-MM-DD) ↔ int32 (dias desde epoch Unix)
function dateToI32(s){if(!s)return 0;return Math.floor(new Date(s+'T00:00:00Z').getTime()/86400000)}
function i32ToDate(v){if(!v)return'';return new Date(v*86400000).toISOString().slice(0,10)}

// Gerador de código alfanumérico aleatório de 10 caracteres
function nanoId(){
  const a='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  return Array.from(crypto.getRandomValues(new Uint8Array(10))).map(b=>a[b%62]).join('');
}
