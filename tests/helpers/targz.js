'use strict';
// Builds a GitHub-style .tar.gz in memory for tests (pax global header + top folder).
const zlib = require('zlib');

function tarHeader(name, size, typeflag = '0', mode = 0o644, linkname = '') {
  const h = Buffer.alloc(512);
  h.write(name, 0, 100, 'utf8');
  h.write(mode.toString(8).padStart(7, '0') + '\0', 100);
  h.write('0000000\0', 108);
  h.write('0000000\0', 116);
  h.write(size.toString(8).padStart(11, '0') + '\0', 124);
  h.write('00000000000\0', 136);
  h.write('        ', 148);
  h.write(typeflag, 156);
  h.write(linkname, 157, 100, 'utf8');
  h.write('ustar\0', 257);
  h.write('00', 263);
  let sum = 0;
  for (const b of h) sum += b;
  h.write(sum.toString(8).padStart(6, '0') + '\0 ', 148);
  return h;
}
function pad(buf) {
  const rem = buf.length % 512;
  return rem ? Buffer.concat([buf, Buffer.alloc(512 - rem)]) : buf;
}
function makeTarGz(files, { top = 'repo-abc123', extra = [] } = {}) {
  const parts = [];
  // pax global header like GitHub emits
  const g = Buffer.from('52 comment=0123456789abcdef0123456789abcdef01234567\n');
  parts.push(tarHeader('pax_global_header', g.length, 'g'), pad(g));
  parts.push(tarHeader(`${top}/`, 0, '5', 0o755));
  for (const [rel, content, opts = {}] of [...Object.entries(files).map(([k, v]) => [k, v]), ...extra]) {
    const data = Buffer.from(content);
    parts.push(tarHeader(`${top}/${rel}`, data.length, opts.type || '0', opts.mode || 0o644, opts.link || ''), pad(data));
  }
  parts.push(Buffer.alloc(1024));
  return zlib.gzipSync(Buffer.concat(parts));
}


module.exports = { makeTarGz, tarHeader, pad };
