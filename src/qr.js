import { encode } from 'uqr';

/** White space around the code, in modules. Scanners expect four. */
const QUIET = 4;

/**
 * Draw a QR code as an SVG string. Modules are drawn as one path so the
 * code stays crisp at any size and scans reliably.
 *
 * @param {string} text
 * @param {{ label?: string }} [opts]
 * @returns {string}
 */
export function qrSvg(text, opts = {}) {
  const { data, size } = encode(text, { ecc: 'M', border: 0 });
  const quiet = QUIET;
  const total = size + quiet * 2;
  let d = '';
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (data[y][x]) d += `M${x + quiet} ${y + quiet}h1v1h-1z`;
    }
  }
  const label = opts.label ? `<title>${escapeXml(opts.label)}</title>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" role="img" shape-rendering="crispEdges">${label}<rect width="${total}" height="${total}" fill="#fff"/><path d="${d}" fill="#111"/></svg>`;
}

/**
 * Render a QR code to a PNG data URL, sized for printing or posting.
 *
 * @param {string} text
 * @param {number} [px] Width and height in pixels.
 * @returns {string}
 */
export function qrPng(text, px = 1024) {
  const { data, size } = encode(text, { ecc: 'M', border: 0 });
  const quiet = QUIET;
  const total = size + quiet * 2;
  const scale = Math.floor(px / total);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = total * scale;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#111';
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (data[y][x]) ctx.fillRect((x + quiet) * scale, (y + quiet) * scale, scale, scale);
    }
  }
  return canvas.toDataURL('image/png');
}

function escapeXml(s) {
  return String(s).replace(/[<>&"']/g, (c) => `&#${c.charCodeAt(0)};`);
}
