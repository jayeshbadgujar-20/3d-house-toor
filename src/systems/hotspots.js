import * as THREE from 'three';

// Projects 3D room coordinates into pixel-locked screen-space hotspot pins
export function createHotspots(rooms, layerEl, hoverCardEl, onSelect) {
  const hcEyebrow = document.getElementById('hc-eyebrow');
  const hcTitle = document.getElementById('hc-title');
  const hcDims = document.getElementById('hc-dims');

  const items = rooms.map((room) => {
    const btn = document.createElement('button');
    btn.className = 'pin';
    btn.setAttribute('aria-label', `Inspect ${room.name}`);
    btn.innerHTML = `<span class="pin-dot"></span><span class="pin-label">${room.name}</span>`;

    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      hoverCardEl.classList.add('hidden');
      onSelect(room);
    });

    btn.addEventListener('mouseenter', () => {
      hcEyebrow.textContent = room.level;
      hcTitle.textContent = room.name;
      hcDims.textContent = `${room.dims} · ${room.orientation}`;
      hoverCardEl.classList.remove('hidden');
    });

    btn.addEventListener('mouseleave', () => {
      hoverCardEl.classList.add('hidden');
    });

    layerEl.appendChild(btn);
    return { room, btn, vec: new THREE.Vector3(...room.pos) };
  });

  let visible = true;

  function setVisible(flag) {
    visible = flag;
    layerEl.classList.toggle('hidden', !flag);
    if (!flag) hoverCardEl.classList.add('hidden');
  }

  function update(camera, width, height, roofOffsetY = 0) {
    if (!visible) return;
    items.forEach(({ room, btn, vec }) => {
      vec.set(room.pos[0], room.pos[1], room.pos[2]);
      // Move terrace pin with first-floor lift when cutaway is active
      if (room.id === 'terrace') vec.y += roofOffsetY;

      vec.project(camera);
      const inFront = vec.z >= -1 && vec.z <= 1;
      const sx = (vec.x * 0.5 + 0.5) * width;
      const sy = (-vec.y * 0.5 + 0.5) * height;
      const inBounds = sx > 40 && sx < width - 40 && sy > 60 && sy < height - 90;

      if (inFront && inBounds) {
        btn.style.display = 'flex';
        btn.style.left = `${sx}px`;
        btn.style.top = `${sy}px`;
        if (!hoverCardEl.classList.contains('hidden') && hoverCardEl.dataset.roomId === room.id) {
          hoverCardEl.style.left = `${sx}px`;
          hoverCardEl.style.top = `${sy}px`;
        }
      } else {
        btn.style.display = 'none';
      }
    });
  }

  // Track active hover room id for card tracking
  items.forEach(({ room, btn }) => {
    btn.addEventListener('mouseenter', () => {
      hoverCardEl.dataset.roomId = room.id;
    });
  });

  return { setVisible, update };
}
