// Dual-buffer crossfade showcase for the user's real architectural elevations
// Synced smoothly with the live 0-100% Day/Night slider
export function createElevationGallery(elevations) {
  const stage = document.getElementById('gallery-stage');
  const bufA = document.getElementById('gallery-buf-a');
  const bufB = document.getElementById('gallery-buf-b');
  const tint = document.getElementById('gallery-lighting-tint');
  const tagEl = document.getElementById('gallery-tag');
  const titleEl = document.getElementById('gallery-title');
  const descEl = document.getElementById('gallery-desc');
  const thumbsEl = document.getElementById('gallery-thumbs');

  let activeBuf = 'a';
  let currentIndex = 0;

  elevations.forEach((el, idx) => {
    const btn = document.createElement('button');
    btn.className = `g-thumb${idx === 0 ? ' active' : ''}`;
    btn.title = el.title;
    btn.innerHTML = `<img src="${el.src}" alt="${el.title}" />`;
    btn.addEventListener('click', () => show(idx));
    thumbsEl.appendChild(btn);
  });

  // Preload initial image
  bufA.src = elevations[0].src;

  function show(index) {
    const item = elevations[index];
    if (!item) return;
    currentIndex = index;

    const incoming = activeBuf === 'a' ? bufB : bufA;
    const outgoing = activeBuf === 'a' ? bufA : bufB;

    incoming.src = item.src;
    const reveal = () => {
      incoming.classList.add('active');
      outgoing.classList.remove('active');
      activeBuf = activeBuf === 'a' ? 'b' : 'a';
    };

    if (incoming.complete) {
      reveal();
    } else {
      incoming.onload = reveal;
    }

    tagEl.textContent = item.tag;
    titleEl.textContent = item.title;
    descEl.textContent = item.desc;

    thumbsEl.querySelectorAll('.g-thumb').forEach((t, i) => {
      t.classList.toggle('active', i === index);
    });
  }

  function setVisible(visible) {
    stage.classList.toggle('hidden', !visible);
    stage.setAttribute('aria-hidden', visible ? 'false' : 'true');
  }

  // Live Day -> Golden Hour -> Night visual grade matching slider value 0..100
  function applySolarGrade(val) {
    const t = Math.max(0, Math.min(1, val / 100));
    let brightness = 1.0;
    let saturate = 1.05;
    let contrast = 1.04;
    let overlay = 'rgba(0,0,0,0)';

    if (t < 0.3) {
      // Dawn to noon
      const f = t / 0.3;
      brightness = 0.88 + f * 0.16;
      saturate = 0.96 + f * 0.1;
      overlay = `rgba(255, 190, 130, ${(1 - f) * 0.12})`;
    } else if (t < 0.65) {
      // Noon to golden hour
      const f = (t - 0.3) / 0.35;
      brightness = 1.04 - f * 0.08;
      saturate = 1.06 + f * 0.14;
      overlay = `rgba(235, 145, 65, ${f * 0.18})`;
    } else {
      // Golden hour to deep night
      const f = (t - 0.65) / 0.35;
      brightness = 0.96 - f * 0.42;
      contrast = 1.04 + f * 0.16;
      saturate = 1.18 - f * 0.25;
      overlay = `rgba(12, 22, 48, ${f * 0.46})`;
    }

    const filter = `brightness(${brightness.toFixed(2)}) saturate(${saturate.toFixed(2)}) contrast(${contrast.toFixed(2)})`;
    bufA.style.filter = filter;
    bufB.style.filter = filter;
    tint.style.background = overlay;
  }

  return { show, setVisible, applySolarGrade, getCurrent: () => currentIndex };
}
