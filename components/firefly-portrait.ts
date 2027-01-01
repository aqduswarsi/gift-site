// The portrait forms from coloured sparks, then a soft-edged photo restores fine detail.
function lightAtlas() {
  const atlas = document.createElement("canvas");
  atlas.width = 32 * 24;
  atlas.height = 16 * 24;
  const ctx = atlas.getContext("2d")!;
  for (let i = 0; i < 512; i++) {
    const x = i % 32 * 24 + 12, y = (i >> 5) * 24 + 12;
    const r = (i >> 6) * 36, g = ((i >> 3) & 7) * 36, b = (i & 7) * 36;
    const glow = ctx.createRadialGradient(x, y, 0, x, y, 12);
    glow.addColorStop(0, `rgb(${r + 60},${g + 50},${b + 30})`);
    glow.addColorStop(.27, `rgb(${r},${g},${b})`);
    glow.addColorStop(.41, `rgba(${r},${g},${b},.42)`);
    glow.addColorStop(1, `rgba(${r},${g},${b},0)`);
    ctx.fillStyle = glow;
    ctx.fillRect(x - 12, y - 12, 24, 24);
  }
  return atlas;
}

function portraitFade(u: number, v: number) {
  const radius = Math.hypot(u - .5, v - .5);
  return Math.min(1, Math.min(u, v, 1 - u, 1 - v) * 10, Math.max(0, (.63 - radius) * 6));
}

// Lift midtones once, preserving dark outlines and bright highlights.
function portraitDetail(image: HTMLImageElement, w: number, h: number, dpr: number) {
  const layer = document.createElement("canvas");
  const density = Math.min(dpr, 1440 / Math.max(w, h));
  layer.width = Math.max(1, Math.round(w * density));
  layer.height = Math.max(1, Math.round(h * density));
  const ctx = layer.getContext("2d")!;
  const { width, height } = layer;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(image, 0, 0, width, height);
  const pixels = ctx.getImageData(0, 0, width, height);
  const tone = Uint8ClampedArray.from({ length: 256 }, (_, i) => 255 * (i / 255) ** .76);
  const data = pixels.data;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      data[i] = tone[data[i]];
      data[i + 1] = tone[data[i + 1]];
      data[i + 2] = tone[data[i + 2]];
      data[i + 3] *= portraitFade((x + .5) / width, (y + .5) / height);
    }
  }
  ctx.putImageData(pixels, 0, 0);
  return layer;
}

export function fireflyPortrait(target: HTMLCanvasElement, image: HTMLImageElement, width: number, height: number, dpr: number) {
  const ctx = target.getContext("2d")!;
  const settled = document.createElement("canvas");
  const still = settled.getContext("2d")!;
  target.width = settled.width = Math.round(width * dpr);
  target.height = settled.height = Math.round(height * dpr);
  ctx.scale(dpr, dpr);
  still.scale(dpr, dpr);
  still.globalCompositeOperation = "lighter";

  const scale = Math.min(width * .9 / image.width, height * .65 / image.height);
  const w = image.width * scale, h = image.height * scale;
  const detail = portraitDetail(image, w, h, dpr);
  const pitch = Math.max(1.65, Math.sqrt(w * h / (width < 520 ? 11000 : 20000)));
  const sample = document.createElement("canvas");
  sample.width = Math.max(1, Math.round(w / pitch));
  sample.height = Math.max(1, Math.round(h / pitch));
  const sampler = sample.getContext("2d")!;
  sampler.imageSmoothingQuality = "high";
  sampler.drawImage(image, 0, 0, sample.width, sample.height);
  const pixels = sampler.getImageData(0, 0, sample.width, sample.height).data;
  const atlas = lightAtlas();
  const flies: {
    x: number; y: number; start: number; phase: number; curve: number;
    delay: number; size: number; alpha: number; sx: number; sy: number;
  }[] = [];
  const channel = (value: number) => Math.min(7, Math.round(value / 36));
  for (let i = 0; i < pixels.length; i += 4) {
    const u = (i / 4 % sample.width + .5) / sample.width;
    const v = (Math.floor(i / 4 / sample.width) + .5) / sample.height;
    const alpha = pixels[i + 3] / 255 * portraitFade(u, v);
    if (alpha < .04) continue;
    const r = pixels[i], g = pixels[i + 1], b = pixels[i + 2];
    const light = (.25 * r + .6 * g + .15 * b) / 255;
    const tint = channel(r * .88 + 46) * 64 + channel(g * .88 + 29) * 8 + channel(b * .88 + 10);
    const phase = Math.random() * Math.PI * 2;
    flies.push({
      x: width / 2 + (u - .5) * w + Math.sin(phase) * pitch * .16,
      y: height / 2 + (v - .5) * h + Math.cos(phase) * pitch * .16,
      start: Math.random() * width, phase, curve: (Math.random() - .5) * width * .48,
      delay: 1400 * Math.random() + 700 * (1 - v),
      size: pitch * (1.1 + 1.22 * Math.sqrt(light)), alpha: alpha * (.32 + .68 * Math.sqrt(light)),
      sx: tint % 32 * 24, sy: (tint >> 5) * 24,
    });
  }
  flies.sort((a, b) => a.delay - b.delay);
  const flight = 2300;
  const stride = width < 520 ? 3 : 2;
  let landed = 0;

  // Cache the landed lights and animate just their glints after the reveal.
  return function draw(ms: number) {
    while (landed < flies.length && ms >= flies[landed].delay + flight) {
      const f = flies[landed++];
      still.globalAlpha = f.alpha;
      still.drawImage(atlas, f.sx, f.sy, 24, 24, f.x - f.size / 2, f.y - f.size / 2, f.size, f.size);
    }
    ctx.clearRect(0, 0, width, height);
    ctx.globalAlpha = 1;
    ctx.drawImage(settled, 0, 0, width, height);
    for (let i = Math.ceil(landed / stride) * stride; i < flies.length && flies[i].delay < ms; i += stride) {
      const f = flies[i];
      const t = (ms - f.delay) / flight;
      const drift = (1 - t) ** 2;
      const angle = f.phase + t * 8;
      const x = f.x + (f.start - f.x) * drift + Math.sin(t * Math.PI) * f.curve + drift * 12 * Math.sin(angle);
      const y = f.y + (height + 15 - f.y) * drift + drift * 20 * Math.cos(angle);
      const settle = Math.max(0, (t - .68) / .32);
      const size = f.size * settle + (1 - settle) * (i % 19 ? 3.6 : 10);
      const pulse = .09 + .34 * Math.max(0, Math.sin(angle)) ** 4;
      ctx.globalAlpha = (1 - settle) * pulse + settle * f.alpha;
      ctx.drawImage(atlas, t < .76 ? 26 * 24 : f.sx, t < .76 ? 15 * 24 : f.sy,
        24, 24, x - size / 2, y - size / 2, size, size);
    }
    const progress = Math.min(1, Math.max(0, (ms - 3150) / 1250));
    if (progress > 0) {
      ctx.globalAlpha = .64 * progress * progress * (3 - 2 * progress);
      ctx.drawImage(detail, (width - w) / 2, (height - h) / 2, w, h);
    }
    // A few high lights drift above the flower bed, even without WebGL.
    const count = width < 520 ? 12 : 24;
    for (let i = 0; i < count; i++) {
      const phase = i * 2.4;
      const t = ms * (.00045 + i % 5 * .00008);
      const pulse = (.5 + .5 * Math.sin(phase + t * 3)) ** 3;
      const margin = (width - w) / 2;
      const offset = margin * (.48 + .35 * Math.sin(phase + t));
      const x = i % 2 ? offset : width - offset;
      const y = height * (.49 + .32 * Math.sin(phase * 3 + t * .7) + .04 * Math.cos(t * 2));
      const size = 6 + i % 4 + pulse * 6;
      ctx.globalAlpha = Math.min(1, ms / 900) * (.12 + .8 * pulse);
      ctx.drawImage(atlas, 28 * 24, 15 * 24, 24, 24, x - size / 2, y - size / 2, size, size);
    }
    for (let i = 0; i < landed; i += 13) {
      const f = flies[i];
      const pulse = Math.max(0, Math.sin(ms * .002 + f.phase)) ** 12;
      if (pulse < .04) continue;
      ctx.globalAlpha = pulse * f.alpha * .72;
      const radius = f.size * .83;
      ctx.drawImage(atlas, 26 * 24, 15 * 24, 24, 24, f.x - radius, f.y - radius, radius * 2, radius * 2);
    }
    return landed === flies.length;
  };
}
