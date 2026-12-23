/* Alphalinkx chain ribbon — flat orange arch with a clay service chain that bends with the curve.
   Entrance: when 30% is on screen the band sweeps in from the right edge and the chain follows it in.
   initChainRibbon(rootEl, { items, speed }) → cleanup()
   After the entrance, the SVG band stays static while cached sprites follow the path. */
import { GRAIN_TEXTURE } from '../../lib/noiseTexture';

const ICONS = {
  seo: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/><path d="M8 12.5v-2M10.5 12.5v-4M13 12.5v-3"/>',
  aeo: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9.5h8M8 12.5h5"/>',
  geo: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 16l.7 1.8 1.8.7-1.8.7L19 21l-.7-1.8-1.8-.7 1.8-.7z"/>',
  gbp: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.6"/>',
  web: '<rect x="3" y="4.5" width="18" height="15" rx="2.5"/><path d="M3 9h18"/><path d="M6 6.8h.01M8.5 6.8h.01"/>',
  ads: '<path d="M4 10v4h3l7 4V6L7 10z"/><path d="M17.5 9a4 4 0 0 1 0 6M19.5 6.5a7.5 7.5 0 0 1 0 11"/>',
  ai: '<rect x="6" y="6" width="12" height="12" rx="2.5"/><path d="M9.5 3v3M14.5 3v3M9.5 18v3M14.5 18v3M3 9.5h3M3 14.5h3M18 9.5h3M18 14.5h3"/>',
  social: '<path d="M12 20s-7.5-4.4-7.5-10A4.3 4.3 0 0 1 12 7.6 4.3 4.3 0 0 1 19.5 10c0 5.6-7.5 10-7.5 10z"/>',
  rank: '<path d="M7 4h10v4a5 5 0 0 1-10 0z"/><path d="M7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4M12 13v4M8.5 20h7M10 17h4"/>',
};

function loadIcon(markup) {
  const image = new Image();
  image.src = 'data:image/svg+xml,' + encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
      stroke="#fff6ee" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
      ${markup}
    </svg>`);
  return image;
}

/** @param {HTMLElement} root @param {{items: string[][], speed?: number}} opts */
function initChainRibbon(root, { items, speed = 64 }) {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarsePointer = matchMedia('(pointer: coarse)');
  const uid = 'cr' + Math.random().toString(36).slice(2, 7);

  root.innerHTML = `
    <svg class="cr-back" aria-hidden="true" focusable="false">
      <defs>
        <pattern id="${uid}-grain" patternUnits="userSpaceOnUse" width="160" height="160">
          <image href="${GRAIN_TEXTURE}" width="160" height="160"/>
        </pattern>
      </defs>
      <g class="cr-band">
        <path class="cr-face"/><path class="cr-grain" stroke="url(#${uid}-grain)"/>
      </g>
    </svg>
    <div class="cr-motion" aria-hidden="true">
      <svg class="cr-cable" focusable="false"><path/><path/></svg>
      <div class="cr-light"></div>
      <div class="cr-sprites"></div>
    </div>`;

  const back = root.querySelector('.cr-back');
  const bandGroup = root.querySelector('.cr-band');
  const face = root.querySelector('.cr-face');
  const grain = root.querySelector('.cr-grain');
  const motion = root.querySelector('.cr-motion');
  const cable = root.querySelector('.cr-cable');
  const light = root.querySelector('.cr-light');
  const sprites = root.querySelector('.cr-sprites');
  const measure = document.createElement('canvas').getContext('2d');
  const icons = new Map(items.map(([, key]) => [key, loadIcon(Object.hasOwn(ICONS, key) ? ICONS[key] : ICONS.seo)]));

  const sampleStep = 4;
  let width, band, chip, length, points, left, right, pattern, period;
  let desktopScroll = false, lightVisible = false;
  let offset = 0, velocity = 0, impulse = 0, hover = 1, hoverTarget = 1;
  let raf = 0, lastTime = 0, elapsed = 0, lastY = window.scrollY;
  let introStart, introduced = reducedMotion, visible = false, disposed = false;
  let drag;

  function sample(distance) {
    const position = distance / sampleStep;
    const index = Math.max(0, Math.min(Math.floor(length / sampleStep) - 1, Math.floor(position)));
    const fraction = position - index;
    const a = points[index], b = points[index + 1];
    return [a.x + (b.x - a.x) * fraction, a.y + (b.y - a.y) * fraction];
  }

  function makeChip(label, icon, scale, fontFamily, crestDistance) {
    const size = Math.max(13.5, chip * .38);
    const radius = chip * .34;
    const lead = radius + chip * .24;
    const trail = chip * (width < 640 ? .82 : .44);
    const font = `700 ${size}px ${fontFamily}`;
    measure.font = font;
    const textWidth = measure.measureText(label).width;
    const span = lead + textWidth + trail - chip / 2;
    const inset = (chip + band * .04) / 2 + 1;
    // Fit the shell to the ribbon near the crest, where the mobile curve is most visible.
    const halfSpan = Math.min(span / 2, crestDistance, length - crestDistance);
    const [startX, startY] = sample(crestDistance - halfSpan);
    const [endX, endY] = sample(crestDistance + halfSpan);
    const [crestX, crestY] = sample(crestDistance);
    const chordAngle = Math.atan2(endY - startY, endX - startX);
    const curveDepth = ((startY + endY) / 2 - crestY) * Math.cos(chordAngle) -
      ((startX + endX) / 2 - crestX) * Math.sin(chordAngle);
    const bend = Math.max(0, Math.min(chip * .35, curveDepth));
    const sprite = document.createElement('canvas');
    sprite.width = Math.ceil((span + inset * 2) * scale);
    sprite.height = Math.ceil((inset * 2 + chip * .3 + bend) * scale);
    sprite.style.width = `${sprite.width / scale}px`;
    sprite.style.height = `${sprite.height / scale}px`;
    sprite.className = 'cr-sprite';
    const brush = sprite.getContext('2d');
    brush.scale(scale, scale);

    const center = inset + bend;
    brush.lineCap = 'round';
    function shell(color, weight, y, trim = 0) {
      brush.strokeStyle = color;
      brush.lineWidth = weight;
      brush.beginPath();
      brush.moveTo(inset + trim, center + y);
      brush.quadraticCurveTo(inset + span / 2, center + y - bend * 2, inset + span - trim, center + y);
      brush.stroke();
    }
    shell('rgba(110,25,0,.22)', chip + band * .04, chip * .3);
    shell('#d9b09c', chip, chip * .1);
    shell('#f8e5da', chip, 0);
    shell('rgba(255,250,246,.75)', chip * .42, -chip * .17, chip * .05);

    const gradient = brush.createRadialGradient(inset - radius * .28, center - radius * .4, 0, inset, center, radius);
    gradient.addColorStop(0, '#ffa76f');
    gradient.addColorStop(.55, '#ff6418');
    gradient.addColorStop(1, '#e14d06');
    brush.fillStyle = gradient;
    brush.beginPath();
    brush.arc(inset, center, radius, 0, Math.PI * 2);
    brush.fill();
    brush.fillStyle = 'rgba(255,255,255,.35)';
    brush.beginPath();
    brush.ellipse(inset - radius * .28, center - radius * .42, radius * .42, radius * .22, 0, 0, Math.PI * 2);
    brush.fill();
    if (icon.naturalWidth) brush.drawImage(icon, inset - radius * .56, center - radius * .56, radius * 1.12, radius * 1.12);

    brush.fillStyle = '#1c1412';
    brush.font = font;
    const textCenter = (lead + textWidth / 2) / span;
    const textLift = 4 * bend * textCenter * (1 - textCenter);
    brush.fillText(label, inset + lead, center + size * .35 - textLift);

    sprite.style.transformOrigin = `${inset}px ${center}px`;
    return { sprite, inset, center, span };
  }

  function build() {
    width = root.clientWidth || 1;
    desktopScroll = width >= 640 && !coarsePointer.matches;
    // Match the reserved dimensions in chain-ribbon.css.
    band = Math.max(56, Math.min(84, width * .14), Math.min(152, width * .08));
    const strokeWidth = band + parseFloat(getComputedStyle(root).getPropertyValue('--cr-band-extra'));
    const arch = Math.max(width * .148, Math.min(band * 1.85, width * .4 - 192));
    const top = Math.max(0, strokeWidth / 2 + 2 - .214 * arch);
    const height = arch * 1.05 + strokeWidth * .72 + top;
    chip = width < 640 ? 34 : Math.max(40, Math.min(60, band * .44));
    const y = value => value * arch + top;
    // Ease the lift on the left into the crest along one continuous curve.
    const path = `M${-.25 * width} ${y(1.75)}
      C${.25 * width} ${y(-.0166)} ${.75 * width} ${y(-.0564)} ${1.25 * width} ${y(.618)}`;
    for (const layer of [back, cable]) layer.setAttribute('viewBox', `0 0 ${width} ${height}`);
    back.style.height = motion.style.height = `${height}px`;
    for (const layer of [face, grain]) {
      layer.setAttribute('d', path);
      layer.style.strokeWidth = strokeWidth;
    }
    const [cableShadow, cableFace] = cable.children;
    cableShadow.setAttribute('d', path);
    cableShadow.style.strokeWidth = Math.max(4, band * .034);
    cableShadow.setAttribute('transform', `translate(0 ${band * .045})`);
    cableFace.setAttribute('d', path);
    cableFace.style.strokeWidth = Math.max(3, band * .026);
    if (!measure) return;

    const scale = Math.min(devicePixelRatio || 1, 2);
    const fontFamily = getComputedStyle(motion).fontFamily;
    length = face.getTotalLength();
    points = Array.from({ length: Math.floor(length / sampleStep) + 2 },
      (_, index) => face.getPointAtLength(Math.min(length, index * sampleStep)));
    left = points.findIndex(point => point.x >= 0) * sampleStep;
    right = points.findIndex(point => point.x >= width) * sampleStep;
    const crestIndex = points.reduce((lowest, point, index) => point.y < points[lowest].y ? index : lowest, 0);
    const crestDistance = crestIndex * sampleStep;

    period = 0;
    pattern = items.map(([label, key]) => {
      const art = makeChip(label, icons.get(key), scale, fontFamily, crestDistance);
      const start = period;
      const gap = chip * 1.95;
      period += art.span + gap;
      return { ...art, start, beadOffset: art.span + gap / 2, copies: [] };
    });
    const fragment = document.createDocumentFragment();
    for (const art of pattern) {
      // Keep only the copies that can overlap the visible arc at the same time.
      const count = Math.floor((right - left + chip * 2 + art.beadOffset) / period) + 1;
      for (let index = 0; index < count; index++) {
        const sprite = index === 0 ? art.sprite : art.sprite.cloneNode();
        if (index > 0) sprite.getContext('2d').drawImage(art.sprite, 0, 0);
        const bead = document.createElement('div');
        bead.className = 'cr-bead';
        bead.style.width = bead.style.height = `${chip * .42}px`;
        bead.style.fontSize = `${chip}px`;
        fragment.append(bead, sprite);
        art.copies.push({ sprite, bead, showChip: true, showBead: true });
      }
    }
    sprites.replaceChildren(fragment);
    light.style.width = `${band * 1.6}px`;
    reveal();
    draw();
  }

  function reveal() {
    if (introduced) return;
    const time = introStart === undefined ? 0 : elapsed - introStart;
    const ease = (progress, power) => 1 - Math.pow(1 - Math.max(0, Math.min(1, progress)), power);
    const bandProgress = ease(time / 1.15, 4);
    const chainProgress = Math.min(bandProgress, ease((time - .12) / 1.25, 3));
    // Reveal the stroke from its right end so the moving edge has a true round cap.
    bandGroup.style.strokeDasharray = bandProgress < 1 ? `${length} ${length}` : '';
    bandGroup.style.strokeDashoffset = bandProgress < 1 ? `${-(1 - bandProgress) * length}` : '';
    const [chainX] = sample((1 - chainProgress) * length);
    const chainInset = Math.max(0, Math.min(width, chainX));
    motion.style.clipPath = chainInset > 0 ? `inset(0 0 0 ${chainInset}px)` : '';
    introduced = chainProgress >= 1;
  }

  function drawCopy(art, copy, start, from, to) {
    const end = start + art.span;
    const showChip = end >= from && start <= to;
    if (showChip !== copy.showChip) {
      copy.sprite.style.visibility = showChip ? '' : 'hidden';
      copy.showChip = showChip;
    }
    if (showChip) {
      const [x, y] = sample(start);
      const [endX, endY] = sample(end);
      const angle = Math.atan2(endY - y, endX - x);
      copy.sprite.style.transform = `translate3d(${x - art.inset}px,${y - art.center}px,0) rotate(${angle}rad)`;
    }

    const distance = start + art.beadOffset;
    const showBead = distance >= from && distance <= to;
    if (showBead !== copy.showBead) {
      copy.bead.style.visibility = showBead ? '' : 'hidden';
      copy.showBead = showBead;
    }
    if (showBead) {
      const [x, y] = sample(distance);
      copy.bead.style.transform = `translate3d(${x - chip * .21}px,${y - chip * .21}px,0)`;
    }
  }

  function draw() {
    const phase = ((offset % period) + period) % period;
    const from = left - chip;
    const to = right + chip;
    for (const art of pattern) {
      const anchor = phase + art.start;
      const repeat = Math.ceil((from - art.beadOffset - anchor) / period);
      let start = anchor + repeat * period;
      for (const copy of art.copies) {
        drawCopy(art, copy, start, from, to);
        start += period;
      }
    }

    const pulse = (elapsed % 6) / 3.2;
    const run = band * 1.6;
    const s = (1 - pulse) * (length + run) - run / 2;
    const glowing = !reducedMotion && introduced && pulse < 1 && s >= left - run && s <= right + run;
    if (glowing) {
      light.style.opacity = Math.sin(pulse * Math.PI);
      const [x, y] = sample(s);
      const [endX, endY] = sample(s + run / 4);
      const [startX, startY] = sample(s - run / 4);
      light.style.transform = `translate3d(${x - run / 2}px,${y - 2}px,0) rotate(${Math.atan2(endY - startY, endX - startX)}rad)`;
    } else if (lightVisible) {
      light.style.opacity = '0';
    }
    lightVisible = glowing;
  }

  function queueFrame() {
    if (!raf && pattern) raf = requestAnimationFrame(frame);
  }

  function frame(now) {
    raf = 0;
    if (reducedMotion) {
      draw();
      return;
    }
    if (!visible || document.hidden) return;

    const frameTime = (now - (lastTime || now)) / 1000;
    const dt = Math.min(.05, frameTime);
    lastTime = now;
    elapsed += dt;
    const drift = -speed * (band / 115);
    const scrollBoost = Math.min(1, band / 84);
    const y = window.scrollY;
    let scrollMotion = 0;
    if (!drag) {
      if (desktopScroll) {
        const scrollSpeed = (lastY - y) / Math.max(frameTime, 1 / 120);
        scrollMotion = Math.max(-420, Math.min(420, scrollSpeed * .42 * scrollBoost));
      } else {
        impulse = Math.max(-900, Math.min(900, impulse - (y - lastY) * 4 * scrollBoost));
      }
    }
    lastY = y;
    if (introStart === undefined) {
      introStart = elapsed;
      velocity = impulse = drift * (desktopScroll ? 2.5 : 8) * scrollBoost;
    }
    reveal();
    hover += (hoverTarget - hover) * (1 - Math.pow(.015, dt));
    impulse *= Math.pow(.06, dt);
    velocity += (drift * hover + impulse + scrollMotion - velocity) * (1 - Math.pow(.001, dt));
    if (!drag) offset += velocity * dt;
    draw();
    queueFrame();
  }

  function syncPlayback() {
    if (visible && !reducedMotion && !document.hidden) {
      if (!raf) {
        lastY = window.scrollY;
        lastTime = 0;
        queueFrame();
      }
    } else {
      cancelAnimationFrame(raf);
      raf = 0;
      impulse = 0;
    }
  }

  motion.addEventListener('pointerenter', () => { hoverTarget = .22; });
  motion.addEventListener('pointerleave', () => { hoverTarget = 1; });
  motion.addEventListener('pointerdown', event => {
    if (drag || event.button !== 0 || !pattern) return;
    drag = { id: event.pointerId, x: event.clientX, time: performance.now(), velocity: 0 };
    motion.setPointerCapture(event.pointerId);
    root.classList.add('is-drag');
  });
  motion.addEventListener('pointermove', event => {
    if (event.pointerId !== drag?.id) return;
    const now = performance.now();
    const dx = event.clientX - drag.x;
    drag.velocity = drag.velocity * .6 + dx * 400 / Math.max(1, now - drag.time);
    drag.x = event.clientX;
    drag.time = now;
    offset += dx * 1.15;
    queueFrame();
  });
  function endDrag(event) {
    if (event.pointerId !== drag?.id) return;
    velocity = impulse = Math.max(-2400, Math.min(2400, drag.velocity));
    drag = undefined;
    root.classList.remove('is-drag');
  }
  motion.addEventListener('pointerup', endDrag);
  motion.addEventListener('pointercancel', endDrag);
  motion.addEventListener('lostpointercapture', endDrag);

  let resizeFrame = 0;
  const resize = new ResizeObserver(() => {
    if (root.clientWidth === width || resizeFrame) return;
    resizeFrame = requestAnimationFrame(() => {
      resizeFrame = 0;
      if (root.clientWidth !== width) build();
    });
  });
  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting && (introStart !== undefined || entry.intersectionRatio >= .3);
    syncPlayback();
  }, { threshold: [0, .3] });

  Promise.all([document.fonts.ready, ...Array.from(icons.values(), icon => icon.decode().catch(() => {}))]).then(() => {
    if (disposed) return;
    build();
    resize.observe(root);
    intersection.observe(root);
    document.addEventListener('visibilitychange', syncPlayback);
  });

  return () => {
    disposed = true;
    cancelAnimationFrame(raf);
    cancelAnimationFrame(resizeFrame);
    resize.disconnect();
    intersection.disconnect();
    document.removeEventListener('visibilitychange', syncPlayback);
    root.classList.remove('is-drag');
    root.replaceChildren();
  };
}

export { initChainRibbon };
