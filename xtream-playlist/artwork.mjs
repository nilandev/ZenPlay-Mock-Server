// Generated artwork for the mock server: posters, backdrops, episode stills
// and channel logos, drawn as SVG from the title alone — no real images, so
// nothing to license. Same title, same picture, every time.
//
// Each genre has its own illustrated scenes (a ringed planet for sci-fi, a
// neon skyline for thrillers, a striped retro sun for action…) and each title
// picks its own hue and colour harmony, so a row of posters looks like a shelf
// of real key art rather than one colour scheme repeated.
//
// Only SVG that every client renders: gradients, paths, shapes, opacity and
// clip paths. No filters or blur (Android's SVG renderer has none), so glows
// are radial gradients that fade to transparent.

import { rng } from "./catalog.mjs";

const FONT = "Helvetica Neue, Helvetica, Arial, sans-serif";

function escapeXml(text) {
  return String(text).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[c]);
}

/** Splits a title into lines of roughly `width` characters. */
function wrap(text, width) {
  const lines = [];
  let line = "";
  for (const word of text.split(" ")) {
    if (line && (line + " " + word).length > width) {
      lines.push(line);
      line = word;
    } else line = line ? `${line} ${word}` : word;
  }
  if (line) lines.push(line);
  return lines;
}

/** Unique gradient ids per drawing, so several SVGs inlined in one page never collide. */
function ids(seed) {
  let n = 0;
  const base = `g${Math.abs([...seed].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7)).toString(36)}`;
  return () => `${base}_${n++}`;
}

const glow = (id, colour, opacity = 1) =>
  `<radialGradient id="${id}"><stop offset="0" stop-color="${colour}" stop-opacity="${opacity}"/><stop offset="1" stop-color="${colour}" stop-opacity="0"/></radialGradient>`;

const vgrad = (id, stops) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join("")}</linearGradient>`;

/** A ridge line across the width: a filled silhouette from `y` (± `amp`) down to the bottom. */
function ridge(r, w, h, y, amp, steps, fill, opacity = 1) {
  let d = `M0 ${h} L0 ${y}`;
  for (let i = 1; i <= steps; i++) d += ` L${((w * i) / steps).toFixed(1)} ${(y + (r.next() * 2 - 1) * amp).toFixed(1)}`;
  return `<path d="${d} L${w} ${h} Z" fill="${fill}" opacity="${opacity}"/>`;
}

/** Scattered dots: stars, bokeh, confetti. */
function dots(r, w, h, count, colours, rMin, rMax, yMax = h, opMin = 0.4, opMax = 1, yMin = 0) {
  let out = "";
  for (let i = 0; i < count; i++) {
    const c = colours[r.int(0, colours.length - 1)];
    const rad = rMin + r.next() * (rMax - rMin);
    out += `<circle cx="${(r.next() * w).toFixed(1)}" cy="${(yMin + r.next() * (yMax - yMin)).toFixed(1)}" r="${rad.toFixed(1)}" fill="${c}" opacity="${(opMin + r.next() * (opMax - opMin)).toFixed(2)}"/>`;
  }
  return out;
}

// --- Scenes --------------------------------------------------------------------
// Each scene draws a full-bleed picture into w × h and returns { defs, body }.

const SCENES = {
  /** Ringed planet, nebula glow and a starfield. */
  space(r, w, h, id, p) {
    const sky = id(), neb1 = id(), neb2 = id(), planet = id(), ringId = id();
    const cx = w * (0.3 + r.next() * 0.4), cy = h * (0.22 + r.next() * 0.14), pr = Math.min(w, h) * (0.2 + r.next() * 0.1);
    const tilt = r.int(-24, -8);
    const defs = vgrad(sky, [[0, p.deep], [1, "#05030c"]]) + glow(neb1, p.a, 0.75) + glow(neb2, p.b, 0.6)
      + `<linearGradient id="${planet}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${p.c}"/><stop offset="0.55" stop-color="${p.a}"/><stop offset="1" stop-color="#0b0618"/></linearGradient>`
      + `<linearGradient id="${ringId}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${p.c}" stop-opacity="0"/><stop offset="0.5" stop-color="${p.c}" stop-opacity="0.9"/><stop offset="1" stop-color="${p.c}" stop-opacity="0"/></linearGradient>`;
    const ringEl = (half) => `<path d="M${cx - pr * 1.9} ${cy} A${pr * 1.9} ${pr * 0.42} 0 0 ${half} ${cx + pr * 1.9} ${cy}" fill="none" stroke="url(#${ringId})" stroke-width="${pr * 0.09}" transform="rotate(${tilt} ${cx} ${cy})"/>`;
    const body = `<rect width="${w}" height="${h}" fill="url(#${sky})"/>`
      + `<ellipse cx="${w * r.next()}" cy="${h * 0.3}" rx="${w * 0.7}" ry="${h * 0.35}" fill="url(#${neb1})"/>`
      + `<ellipse cx="${w * r.next()}" cy="${h * 0.6}" rx="${w * 0.6}" ry="${h * 0.3}" fill="url(#${neb2})"/>`
      + dots(r, w, h, Math.round((w * h) / 9000), ["#ffffff", "#ffe9c7", "#cfe3ff"], 0.6, 2.2)
      + ringEl(0) + `<circle cx="${cx}" cy="${cy}" r="${pr}" fill="url(#${planet})"/>` + ringEl(1)
      + `<circle cx="${cx + pr * 2.6}" cy="${cy + pr * 1.4}" r="${pr * 0.16}" fill="${p.b}" opacity="0.9"/>`
      + ridge(r, w, h, h * 0.86, h * 0.04, 9, "#07040f");
    return { defs, body };
  },

  /** Neon night skyline with lit windows under a glowing sky. */
  city(r, w, h, id, p) {
    const sky = id(), halo = id(), street = id();
    const defs = vgrad(sky, [[0, "#06040f"], [0.55, p.deep], [1, p.a]]) + glow(halo, p.b, 0.85) + vgrad(street, [[0, p.a, 0.35], [1, "#05030a", 1]]);
    let body = `<rect width="${w}" height="${h}" fill="url(#${sky})"/>`
      + `<circle cx="${w * (0.25 + r.next() * 0.5)}" cy="${h * 0.42}" r="${w * 0.45}" fill="url(#${halo})"/>`
      + dots(r, w, h, 30, ["#ffffff"], 0.6, 1.6, h * 0.4, 0.3, 0.8);
    // Two rows of buildings: far (lighter), near (dark, with windows).
    for (const [row, colour, tall] of [[0, p.mid, 0.5], [1, "#07050d", 0.62]]) {
      let x = -10;
      while (x < w) {
        const bw = w * (0.07 + r.next() * 0.09);
        const top = h * (1 - tall * (0.45 + r.next() * 0.55));
        body += `<rect x="${x.toFixed(1)}" y="${top.toFixed(1)}" width="${bw.toFixed(1)}" height="${h}" fill="${colour}"/>`;
        if (row === 1) {
          if (r.next() > 0.6) body += `<rect x="${(x + bw * 0.45).toFixed(1)}" y="${(top - h * 0.05).toFixed(1)}" width="${(bw * 0.08).toFixed(1)}" height="${(h * 0.05).toFixed(1)}" fill="${colour}"/>`;
          const cell = Math.max(6, w / 70);
          for (let wy = top + cell; wy < h * 0.92; wy += cell * 1.7) {
            for (let wx = x + cell * 0.6; wx < x + bw - cell; wx += cell * 1.5) {
              if (r.next() > 0.62) body += `<rect x="${wx.toFixed(1)}" y="${wy.toFixed(1)}" width="${(cell * 0.7).toFixed(1)}" height="${(cell * 0.9).toFixed(1)}" fill="${r.next() > 0.5 ? p.c : p.b}" opacity="${(0.55 + r.next() * 0.45).toFixed(2)}"/>`;
            }
          }
        }
        x += bw + w * 0.004;
      }
    }
    body += `<rect y="${h * 0.88}" width="${w}" height="${h * 0.12}" fill="url(#${street})"/>`;
    return { defs, body };
  },

  /** Retro sunset: a big striped sun over layered ridges and speed lines. */
  sunset(r, w, h, id, p) {
    const sky = id(), sun = id(), halo = id();
    const cx = w * (0.35 + r.next() * 0.3), cy = h * (0.42 + r.next() * 0.08), sr = Math.min(w, h) * 0.3;
    const defs = vgrad(sky, [[0, p.deep], [0.6, p.a], [1, p.b]]) + vgrad(sun, [[0, p.c], [1, p.b]]) + glow(halo, p.c, 0.6);
    let stripes = "";
    for (let i = 0; i < 6; i++) {
      const y = cy + sr * (0.05 + i * 0.17);
      stripes += `<rect x="${cx - sr}" y="${y.toFixed(1)}" width="${sr * 2}" height="${(sr * (0.02 + i * 0.022)).toFixed(1)}" fill="${p.a}"/>`;
    }
    const body = `<rect width="${w}" height="${h}" fill="url(#${sky})"/>`
      + `<circle cx="${cx}" cy="${cy}" r="${sr * 2.2}" fill="url(#${halo})"/>`
      + `<circle cx="${cx}" cy="${cy}" r="${sr}" fill="url(#${sun})"/>${stripes}`
      + ridge(r, w, h, cy + sr * 0.55, h * 0.06, 6, p.mid, 0.95)
      + ridge(r, w, h, cy + sr * 0.85, h * 0.05, 8, p.deep, 0.95)
      + ridge(r, w, h, h * 0.86, h * 0.03, 12, "#0a0507");
    return { defs, body };
  },

  /** Moonlit forest in fog. */
  forest(r, w, h, id, p) {
    const sky = id(), moon = id(), fog = id();
    const mx = w * (0.25 + r.next() * 0.5), my = h * (0.2 + r.next() * 0.1), mr = Math.min(w, h) * 0.12;
    const defs = vgrad(sky, [[0, "#04060a"], [0.6, p.deep], [1, p.mid]]) + glow(moon, p.c, 0.7) + vgrad(fog, [[0, p.c, 0], [0.5, p.c, 0.22], [1, p.c, 0]]);
    let trees = "";
    // A fir: a trunk and three stacked tiers, so it reads as a tree even as a silhouette.
    const fir = (x, by, tw, th, colour) => {
      let d = `M${(x - tw * 0.05).toFixed(1)} ${by} h${(tw * 0.1).toFixed(1)} v${(-th * 0.18).toFixed(1)} h${(-tw * 0.1).toFixed(1)} Z`;
      for (let t = 0; t < 3; t++) {
        const base = by - th * (0.12 + t * 0.26), top = base - th * 0.44, half = tw * (0.5 - t * 0.12);
        d += ` M${(x - half).toFixed(1)} ${base.toFixed(1)} L${x.toFixed(1)} ${top.toFixed(1)} L${(x + half).toFixed(1)} ${base.toFixed(1)} Z`;
      }
      return `<path d="${d}" fill="${colour}"/>`;
    };
    for (const [colour, base, height, opacity] of [[p.mid, 0.7, 0.26, 0.55], [p.mid, 0.78, 0.34, 0.9], ["#05070a", 0.9, 0.46, 1]]) {
      let x = -10;
      const ground = h * base;
      while (x < w + 30) {
        const tw = w * (0.1 + r.next() * 0.08), th = h * height * (0.65 + r.next() * 0.45);
        trees += `<g opacity="${opacity}">${fir(x, ground + 2, tw, th, colour)}</g>`;
        x += tw * (0.55 + r.next() * 0.5);
      }
      trees += `<rect y="${ground}" width="${w}" height="${h}" fill="${colour}" opacity="${opacity}"/>`;
    }
    const body = `<rect width="${w}" height="${h}" fill="url(#${sky})"/>`
      + dots(r, w, h, 25, ["#ffffff"], 0.5, 1.4, h * 0.45, 0.2, 0.6)
      + `<circle cx="${mx}" cy="${my}" r="${mr * 4}" fill="url(#${moon})"/><circle cx="${mx}" cy="${my}" r="${mr}" fill="${p.c}"/>`
      + `<circle cx="${mx + mr * 0.3}" cy="${my - mr * 0.15}" r="${mr * 0.9}" fill="${p.deep}" opacity="${r.next() > 0.5 ? 0.85 : 0}"/>`
      + trees + `<rect y="${h * 0.58}" width="${w}" height="${h * 0.22}" fill="url(#${fog})"/>`;
    return { defs, body };
  },

  /** Golden-hour bokeh over rooftops: warm, soft, romantic. */
  bokeh(r, w, h, id, p) {
    const sky = id(), sun = id();
    const defs = vgrad(sky, [[0, p.deep], [0.5, p.a], [1, p.b]]) + glow(sun, p.c, 0.9);
    let roofs = "", x = -10;
    while (x < w) {
      const bw = w * (0.08 + r.next() * 0.1), top = h * (0.72 + r.next() * 0.1);
      roofs += r.next() > 0.5
        ? `<path d="M${x} ${h} L${x} ${top} L${x + bw / 2} ${top - bw * 0.35} L${x + bw} ${top} L${x + bw} ${h} Z" fill="${p.mid}"/>`
        : `<rect x="${x}" y="${top}" width="${bw}" height="${h}" fill="${p.mid}"/>`;
      x += bw;
    }
    const body = `<rect width="${w}" height="${h}" fill="url(#${sky})"/>`
      + `<circle cx="${w * (0.3 + r.next() * 0.4)}" cy="${h * 0.55}" r="${w * 0.55}" fill="url(#${sun})"/>`
      + dots(r, w, h, 26, [p.c, "#ffffff", p.b], w * 0.015, w * 0.07, h * 0.8, 0.15, 0.55)
      + roofs;
    return { defs, body };
  },

  /** Sunny hills, puffy clouds and a balloon or kite: bright and friendly. */
  playful(r, w, h, id, p) {
    const sky = id(), sun = id();
    const defs = vgrad(sky, [[0, p.a], [1, p.c]]) + glow(sun, "#fff7c2", 0.9);
    const cloud = (cx, cy, s) => [0, 1, 2, 3].map((i) => `<circle cx="${cx + (i - 1.5) * s * 0.7}" cy="${cy - (i % 3 ? s * 0.25 : 0)}" r="${s * (i % 3 ? 0.6 : 0.45)}" fill="#ffffff"/>`).join("");
    // Sun on either side; then a balloon or a rainbow, so a row of kids' titles doesn't repeat itself.
    const left = r.next() > 0.5;
    const sx = w * (left ? 0.2 : 0.8), sy = h * (0.12 + r.next() * 0.08);
    const bx = w * (left ? 0.6 + r.next() * 0.2 : 0.2 + r.next() * 0.2), by = h * (0.28 + r.next() * 0.12), bs = Math.min(w, h) * 0.08;
    const balloon = `<path d="M${bx} ${by + bs} Q${bx - bs * 0.3} ${by + bs * 2.2} ${bx + bs * 0.2} ${by + bs * 3.2}" stroke="#ffffff" stroke-width="2" fill="none"/>`
      + `<ellipse cx="${bx}" cy="${by}" rx="${bs * 0.8}" ry="${bs}" fill="${p.b}"/><ellipse cx="${bx - bs * 0.25}" cy="${by - bs * 0.35}" rx="${bs * 0.2}" ry="${bs * 0.3}" fill="#ffffff" opacity="0.5"/>`;
    // 0: balloon only, 1: rainbow only, 2: both. Taken from a spread of the draw, as early draws for similar titles cluster.
    const variant = Math.floor(r.next() * 997) % 3;
    const rcx = w * (0.3 + r.next() * 0.4), rcy = h * 0.74, rr = w * 0.3;
    const rainbow = ["#ff595e", "#ffca3a", "#8ac926", "#1982c4", "#6a4c93"].map((c, i) =>
      `<path d="M${rcx - rr + i * w * 0.025} ${rcy} A${rr - i * w * 0.025} ${rr - i * w * 0.025} 0 0 1 ${rcx + rr - i * w * 0.025} ${rcy}" fill="none" stroke="${c}" stroke-width="${w * 0.025}" opacity="0.8"/>`).join("");
    const body = `<rect width="${w}" height="${h}" fill="url(#${sky})"/>`
      + `<circle cx="${sx}" cy="${sy}" r="${w * 0.35}" fill="url(#${sun})"/><circle cx="${sx}" cy="${sy}" r="${w * 0.08}" fill="#fff3a6"/>`
      + (variant > 0 ? rainbow : "")
      + cloud(w * (0.15 + r.next() * 0.3), h * (0.24 + r.next() * 0.1), w * 0.09) + cloud(w * (0.55 + r.next() * 0.3), h * (0.12 + r.next() * 0.1), w * 0.07)
      + (variant !== 1 ? balloon : "")
      + `<ellipse cx="${w * 0.3}" cy="${h * 1.02}" rx="${w * 0.75}" ry="${h * 0.3}" fill="${p.mid}"/>`
      + `<ellipse cx="${w * 0.85}" cy="${h * 1.08}" rx="${w * 0.7}" ry="${h * 0.3}" fill="${p.deep}"/>`
      + dots(r, w, h, 14, ["#ffffff", p.b, "#fff3a6"], 2, Math.max(3, w / 160), h * 0.97, 0.7, 1, h * 0.84);
    return { defs, body };
  },

  /** Layered mountain ranges in atmospheric perspective. */
  mountains(r, w, h, id, p) {
    const sky = id(), sun = id();
    const defs = vgrad(sky, [[0, p.a], [0.7, p.c], [1, p.b]]) + glow(sun, "#fff4d6", 0.9);
    const body = `<rect width="${w}" height="${h}" fill="url(#${sky})"/>`
      + `<circle cx="${w * (0.3 + r.next() * 0.4)}" cy="${h * 0.38}" r="${w * 0.3}" fill="url(#${sun})"/>`
      + ridge(r, w, h, h * 0.45, h * 0.12, 7, p.b, 0.55)
      + ridge(r, w, h, h * 0.56, h * 0.1, 9, p.mid, 0.75)
      + ridge(r, w, h, h * 0.68, h * 0.08, 11, p.deep, 0.9)
      + ridge(r, w, h, h * 0.82, h * 0.05, 14, "#081016");
    return { defs, body };
  },

  /** Ocean at dusk: horizon glow and rolling wave bands. */
  ocean(r, w, h, id, p) {
    const sky = id(), sun = id(), sea = id();
    const defs = vgrad(sky, [[0, p.deep], [0.55, p.a], [1, p.c]]) + glow(sun, p.c, 0.95) + vgrad(sea, [[0, p.a], [1, "#031018"]]);
    const hy = h * (0.5 + r.next() * 0.08);
    let waves = "";
    for (let i = 0; i < 6; i++) {
      const y = hy + (h - hy) * (i / 6) + 8;
      const amp = h * (0.012 + i * 0.008), span = w / (5 - (i % 2));
      let d = `M0 ${y.toFixed(1)}`;
      for (let x = -span * r.next(); x <= w; x += span) d += ` Q${(x + span / 2).toFixed(1)} ${(y - amp * 2).toFixed(1)} ${(x + span).toFixed(1)} ${y.toFixed(1)}`;
      waves += `<path d="${d} L${w} ${h} L0 ${h} Z" fill="${i % 2 ? p.mid : p.deep}" opacity="${(0.55 + i * 0.08).toFixed(2)}"/>`
        + `<path d="${d}" fill="none" stroke="${p.c}" stroke-width="${(1.5 + i * 0.6).toFixed(1)}" opacity="${(0.35 - i * 0.04).toFixed(2)}"/>`;
    }
    const body = `<rect width="${w}" height="${h}" fill="url(#${sky})"/>`
      + `<circle cx="${w * (0.35 + r.next() * 0.3)}" cy="${hy}" r="${w * 0.4}" fill="url(#${sun})"/>`
      + `<rect y="${hy}" width="${w}" height="${h - hy}" fill="url(#${sea})"/>` + waves;
    return { defs, body };
  },

  /** Bold pop-art colour blocks and confetti. */
  pop(r, w, h, id, p) {
    const bg = id();
    const defs = `<linearGradient id="${bg}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${p.a}"/><stop offset="1" stop-color="${p.b}"/></linearGradient>`;
    const ang = r.int(-30, 30);
    const body = `<rect width="${w}" height="${h}" fill="url(#${bg})"/>`
      + `<rect x="${-w}" y="${h * 0.35}" width="${w * 3}" height="${h * 0.22}" fill="${p.c}" transform="rotate(${ang} ${w / 2} ${h / 2})"/>`
      + `<rect x="${-w}" y="${h * 0.62}" width="${w * 3}" height="${h * 0.06}" fill="${p.mid}" transform="rotate(${ang} ${w / 2} ${h / 2})"/>`
      + `<circle cx="${w * (0.25 + r.next() * 0.5)}" cy="${h * 0.3}" r="${Math.min(w, h) * 0.22}" fill="${p.deep}" opacity="0.9"/>`
      + `<circle cx="${w * (0.25 + r.next() * 0.5)}" cy="${h * 0.3}" r="${Math.min(w, h) * 0.12}" fill="#ffffff" opacity="0.92"/>`
      + dots(r, w, h, 40, ["#ffffff", p.c, p.deep], 2, Math.max(4, w / 90), h, 0.6, 1);
    return { defs, body };
  },
};

// Palettes: deep (shadows), mid (silhouettes), a/b (main colours), c (highlights).
// Every title gets its own hue, drawn at random from the whole colour wheel, so
// a row of one genre isn't a run of near-identical posters. Each scene fixes
// only the saturation and lightness of its five roles ([s, l], 0-100), which
// keeps its mood (a night city stays dark, a kids' sky stays bright) in any hue.
const TONES = {
  space: { deep: [70, 12], mid: [65, 22], a: [85, 58], b: [95, 56], c: [90, 74] },
  city: { deep: [70, 16], mid: [45, 22], a: [92, 58], b: [90, 56], c: [95, 72] },
  sunset: { deep: [60, 15], mid: [50, 27], a: [88, 62], b: [92, 70], c: [95, 88] },
  forest: { deep: [55, 12], mid: [40, 17], a: [60, 42], b: [65, 72], c: [70, 92] },
  bokeh: { deep: [50, 25], mid: [45, 14], a: [88, 68], b: [90, 64], c: [100, 92] },
  playful: { deep: [55, 40], mid: [60, 56], a: [80, 66], b: [90, 60], c: [85, 87] },
  mountains: { deep: [35, 20], mid: [32, 33], a: [78, 72], b: [35, 56], c: [85, 85] },
  ocean: { deep: [65, 14], mid: [62, 27], a: [85, 62], b: [70, 46], c: [90, 82] },
  pop: { deep: [80, 34], mid: [85, 55], a: [92, 60], b: [95, 56], c: [95, 92] },
};

// Hue offsets from the title's base hue for [deep, mid, a, b, c]: a colour
// harmony, picked per title, so posters differ in scheme as well as hue.
const HARMONIES = [
  [0, 10, 0, 35, 55], // analogous
  [0, 0, 0, 180, 30], // complementary
  [0, 0, 0, 150, 210], // split complementary
  [0, 0, 0, 120, 240], // triadic
  [-20, 0, 15, -40, 60], // warm-cool drift
];

/** HSL (h in degrees, s and l 0-100) to a #rrggbb string. */
function hsl(h, s, l) {
  h = ((h % 360) + 360) % 360;
  s = Math.max(0, Math.min(100, s)) / 100;
  l = Math.max(0, Math.min(100, l)) / 100;
  const k = (n) => (n + h / 30) % 12;
  const f = (n) => l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
  return `#${[f(0), f(8), f(4)].map((v) => Math.round(v * 255).toString(16).padStart(2, "0")).join("")}`;
}

/** A random base hue, skipping 55-125° (olive, yellow-green and lime), which goes muddy as a main colour. */
function baseHue(r) {
  const hue = r.next() * 290;
  return hue < 55 ? hue : hue + 70;
}

/** Moves a hue out of the bands that turn muddy: dark yellows read as olive, light yellow-greens as lime. */
function clean(hue, lightness) {
  const h = ((hue % 360) + 360) % 360;
  const [lo, hi] = lightness < 45 ? [40, 135] : [75, 130];
  if (h < lo || h > hi) return h;
  return h < (lo + hi) / 2 ? lo - 10 : hi + 15;
}

function paletteFor(name, r) {
  const hue = baseHue(r);
  const offsets = r.pick(HARMONIES);
  const tone = TONES[name];
  const palette = {};
  ["deep", "mid", "a", "b", "c"].forEach((role, i) => {
    const [s, l] = tone[role];
    const light = l + (r.next() * 2 - 1) * 5;
    palette[role] = hsl(clean(hue + offsets[i], light), s + (r.next() * 2 - 1) * 8, light);
  });
  return palette;
}

/** Which scenes suit a genre keyword. A genre string ("Drama, Thriller") is matched by its first listed genre, so a title draws as what it mainly is. */
const GENRE_SCENES = [
  [/sci|fantasy/i, ["space", "space", "forest", "mountains", "city"]],
  [/horror/i, ["forest", "forest", "city", "ocean"]],
  [/thriller|mystery|crime/i, ["city", "city", "forest", "ocean", "mountains"]],
  [/action|adventure/i, ["sunset", "sunset", "mountains", "city", "space", "ocean"]],
  [/romance/i, ["bokeh", "bokeh", "sunset", "ocean", "pop"]],
  [/animation|kids|family/i, ["playful", "playful", "playful", "pop", "space"]],
  [/documentary/i, ["mountains", "ocean", "forest", "space", "city"]],
  [/comedy|reality|lifestyle/i, ["pop", "pop", "bokeh", "playful", "sunset"]],
  [/drama/i, ["ocean", "bokeh", "city", "mountains", "forest", "sunset"]],
];

function sceneFor(genre, r) {
  const parts = String(genre ?? "").split(",").map((g) => g.trim());
  const match = parts.map((g) => GENRE_SCENES.find(([re]) => re.test(g))).find(Boolean);
  return r.pick(match ? match[1] : ["sunset", "ocean", "city"]);
}

// Bright artwork for a highlighted row (New Releases): only daylight scenes, in
// a fixed run of saturated hues (purple, yellow, orange, red, green), lifted
// brighter, with a second hue from the run for the accents. Callers pass the
// title's position in its row, so neighbouring posters never share a colour.
const VIVID_SCENES = ["sunset", "bokeh", "pop", "mountains", "ocean"];
const VIVID_HUES = [275, 46, 26, 352, 140];
// Shadow hue for each: dark yellow and dark orange go olive and brown, so those shade into orange and red instead.
const VIVID_SHADOWS = [270, 14, 350, 345, 150];

function vividPalette(name, r, index) {
  const hue = VIVID_HUES[index % VIVID_HUES.length];
  const shadow = VIVID_SHADOWS[index % VIVID_HUES.length];
  const accent = VIVID_HUES[(index + 2) % VIVID_HUES.length];
  const tone = TONES[name];
  const palette = {};
  for (const role of ["deep", "mid", "a", "b", "c"]) {
    const [s, l] = tone[role];
    // Shadows lifted most, so the whole picture reads bright; highlights stay near white.
    const lift = role === "deep" || role === "mid" ? 14 : role === "c" ? 2 : 6;
    const light = Math.min(l + lift + (r.next() * 2 - 1) * 3, 94);
    palette[role] = hsl(role === "b" ? accent : role === "deep" || role === "mid" ? shadow : hue, Math.min(s + 12, 100), light);
  }
  return palette;
}

function scene(seed, genre, w, h, vivid) {
  const r = rng(seed);
  // A vivid row also steps through the scenes, offset from the hues and shifted once per lap of the
  // hues, so no two neighbours match and a hue never comes back with the same scene.
  const lap = Math.floor(vivid / VIVID_HUES.length);
  const name = vivid == null ? sceneFor(genre, r) : VIVID_SCENES[(vivid * 2 + 1 + lap) % VIVID_SCENES.length];
  const palette = vivid == null ? paletteFor(name, r) : vividPalette(name, r, vivid);
  const id = ids(seed);
  return { ...SCENES[name](r, w, h, id, palette), palette, name };
}

// --- Public artwork ------------------------------------------------------------

/** 2:3 movie/series poster: an illustrated scene with the title set in the lower third. */
export function posterSvg({ title, year, genre, vivid }) {
  const w = 600;
  const h = 900;
  const { defs, body, palette } = scene(`poster:${title}`, genre, w, h, vivid);
  const r = rng(`poster-type:${title}`);
  const id = ids(`poster-shade:${title}`);
  const shade = id();
  const lines = wrap(title.toUpperCase(), 13);
  const size = lines.length > 3 ? 48 : lines.some((line) => line.length > 10) ? 56 : 66;
  const centred = r.next() > 0.5;
  const x = centred ? w / 2 : 44;
  const anchor = centred ? "middle" : "start";
  const startY = h - 150 - (lines.length - 1) * size * 1.02;
  const text = lines.map((line, i) => `<text x="${x}" y="${(startY + i * size * 1.02).toFixed(1)}" text-anchor="${anchor}" font-size="${size}" font-weight="800" letter-spacing="1">${escapeXml(line)}</text>`).join("");
  const tag = String(genre ?? "").split(",")[0].trim().toUpperCase();
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
<defs>${defs}${vgrad(shade, [[0, "#000", 0], [0.5, "#000", 0.35], [1, "#000", 0.92]])}</defs>
${body}
<rect y="${h * 0.45}" width="${w}" height="${h * 0.55}" fill="url(#${shade})"/>
<g fill="#ffffff" font-family="${FONT}">${text}</g>
<rect x="${centred ? w / 2 - 28 : 44}" y="${h - 112}" width="56" height="4" rx="2" fill="${palette.c}"/>
<text x="${x}" y="${h - 72}" text-anchor="${anchor}" fill="${palette.c}" font-family="${FONT}" font-size="22" font-weight="700" letter-spacing="4">${escapeXml(tag)}${year ? ` · ${escapeXml(year)}` : ""}</text>
</svg>`;
}

/** 16:9 backdrop (details page) or episode still: the same world as the poster, wider, with no text (the app sets the title). */
export function backdropSvg({ title, genre, subtitle = "", vivid }) {
  const w = 1280;
  const h = 720;
  // A backdrop shares its poster's scene; an episode still varies it.
  const { defs, body } = scene(subtitle ? `still:${title}:${subtitle}` : `poster:${title}`, genre, w, h, vivid);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
<defs>${defs}</defs>
${body}
</svg>`;
}

/** Glyphs for channel groups, drawn in a 120 × 120 box centred on (0, 0), white. */
const GLYPHS = {
  News: `<circle r="46" fill="none" stroke="#fff" stroke-width="8"/><ellipse rx="20" ry="46" fill="none" stroke="#fff" stroke-width="6"/><path d="M-46 0H46M-40 -22H40M-40 22H40" stroke="#fff" stroke-width="6"/>`,
  Sports: `<circle r="46" fill="none" stroke="#fff" stroke-width="8"/><path d="M0 -22 L21 -7 L13 18 L-13 18 L-21 -7 Z" fill="#fff"/><path d="M0 -22V-46M21 -7L44 -14M13 18L27 38M-13 18L-27 38M-21 -7L-44 -14" stroke="#fff" stroke-width="6"/>`,
  Entertainment: `<path d="M0 -50 L12 -14 L50 -14 L19 8 L31 46 L0 23 L-31 46 L-19 8 L-50 -14 L-12 -14 Z" fill="#fff"/>`,
  Movies: `<rect x="-48" y="-34" width="96" height="68" rx="10" fill="none" stroke="#fff" stroke-width="8"/><path d="M-12 -16 L18 0 L-12 16 Z" fill="#fff"/><path d="M-48 -18H-36M-48 0H-36M-48 18H-36M36 -18H48M36 0H48M36 18H48" stroke="#fff" stroke-width="6"/>`,
  Kids: `<circle r="40" fill="#fff"/><circle cx="-14" cy="-8" r="6" fill="currentColor"/><circle cx="14" cy="-8" r="6" fill="currentColor"/><path d="M-18 12 Q0 30 18 12" stroke="currentColor" stroke-width="7" fill="none" stroke-linecap="round"/>`,
  Documentary: `<path d="M-50 36 L-14 -26 L6 8 L20 -12 L50 36 Z" fill="#fff"/><circle cx="26" cy="-30" r="11" fill="#fff"/>`,
  Music: `<path d="M-18 30 V-34 L34 -46 V18" fill="none" stroke="#fff" stroke-width="8" stroke-linejoin="round"/><circle cx="-28" cy="30" r="14" fill="#fff"/><circle cx="24" cy="18" r="14" fill="#fff"/>`,
  Lifestyle: `<path d="M-44 -2 L0 -42 L44 -2" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><rect x="-32" y="-6" width="64" height="48" rx="6" fill="#fff"/><rect x="-10" y="14" width="20" height="28" rx="3" fill="currentColor"/>`,
};


/** Square channel logo: a vivid gradient badge, the group's glyph, and a short name. */
export function logoSvg({ name, group }) {
  const r = rng(`logo:${name}`);
  // A vivid two-stop gradient from a random hue, so every channel gets its own badge colour.
  const hue = baseHue(r);
  const from = hsl(hue, 85 + r.next() * 10, 50 + r.next() * 8);
  const to = hsl(hue + (r.next() > 0.5 ? 1 : -1) * (30 + r.next() * 40), 85 + r.next() * 10, 46 + r.next() * 8);
  const id = ids(`logo:${name}`);
  const bg = id(), sheen = id();
  const words = name.replace(/[^A-Za-z0-9 ]/g, "").split(" ").filter(Boolean);
  const numeric = words.find((word) => /^\d+$/.test(word));
  const lettered = words.filter((word) => !/^\d+$/.test(word));
  // A short wordmark: the first word if it's short, else initials.
  const mark = (lettered[0] && lettered[0].length <= 10 ? lettered[0] : lettered.slice(0, 3).map((w) => w[0]).join("")) + (numeric ? ` ${numeric}` : "");
  const glyph = (GLYPHS[group] ?? GLYPHS.Entertainment).replaceAll("currentColor", to);
  const fontSize = mark.length > 9 ? 36 : mark.length > 7 ? 42 : mark.length > 5 ? 50 : 58;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">
<defs><linearGradient id="${bg}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient>
${vgrad(sheen, [[0, "#ffffff", 0.28], [0.5, "#ffffff", 0]])}</defs>
<rect x="16" y="16" width="368" height="368" rx="84" fill="url(#${bg})"/>
<rect x="16" y="16" width="368" height="184" rx="84" fill="url(#${sheen})"/>
<g transform="translate(200 150) scale(1.05)">${glyph}</g>
<text x="200" y="${300}" text-anchor="middle" fill="#ffffff" font-family="${FONT}" font-size="${fontSize}" font-weight="800" letter-spacing="1">${escapeXml(mark.toUpperCase())}</text>
</svg>`;
}
