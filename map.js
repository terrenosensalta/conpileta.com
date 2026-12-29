// Mapa de teselas con proyección Web Mercator.
class PoolMap {
  constructor(element, onSelect) {
    this.el = element;
    this.onSelect = onSelect;
    this.center = this.project(-24.7821, -65.4232, 11);
    this.zoom = 10;
    this.items = [];
    element.innerHTML = '<div class="map-tiles"></div><div class="map-pins"></div><div class="map-notice" hidden>Mapa base no disponible · <button>Reintentar</button></div>';
    this.tiles = element.querySelector('.map-tiles');
    this.pins = element.querySelector('.map-pins');
    this.notice = element.querySelector('.map-notice');
    this.notice.querySelector('button').onclick = () => {
      this.tiles.querySelectorAll('[data-failed="1"]').forEach(tile => tile.remove());
      this.updateNotice();
      this.render();
    };
    this.zoomControls = document.createElement('div');
    this.zoomControls.className = 'map-zoom';
    this.zoomControls.innerHTML = '<button aria-label="Acercar">+</button><button aria-label="Alejar">−</button>';
    element.parentElement.append(this.zoomControls);
    this.zoomControls.children[0].onclick = () => this.changeZoom(1);
    this.zoomControls.children[1].onclick = () => this.changeZoom(-1);
    const credit = document.createElement('div');
    credit.className = 'map-credit';
    credit.innerHTML = '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>';
    element.parentElement.append(credit);
    element.tabIndex = 0;
    element.setAttribute('aria-label', 'Mapa de espacios');
    element.addEventListener('pointerdown', e => {
      if (e.target.closest('button')) return;
      this.drag = { x: e.clientX, y: e.clientY, center: [...this.center] };
      element.setPointerCapture(e.pointerId);
      element.classList.add('dragging');
    });
    element.addEventListener('pointermove', e => {
      if (!this.drag) return;
      this.center = [this.drag.center[0] - e.clientX + this.drag.x, this.drag.center[1] - e.clientY + this.drag.y];
      this.render();
    });
    const stop = () => { this.drag = null; element.classList.remove('dragging'); };
    element.addEventListener('pointerup', stop);
    element.addEventListener('pointercancel', stop);
    element.addEventListener('keydown', e => {
      if (e.target !== element) return;
      const delta = { ArrowLeft: [-80,0], ArrowRight: [80,0], ArrowUp: [0,-80], ArrowDown: [0,80] }[e.key];
      if (delta) { e.preventDefault(); this.center = this.center.map((n,i) => n + delta[i]); this.render(); }
      if (e.key === '+' || e.key === '-') { e.preventDefault(); this.changeZoom(e.key === '+' ? 1 : -1); }
    });
    this.observer = new ResizeObserver(() => this.invalidateSize());
    this.observer.observe(element);
  }
  project(lat, lng, zoom) {
    const size = 256 * 2 ** zoom;
    const sin = Math.sin(Math.max(-85, Math.min(85, lat)) * Math.PI / 180);
    return [(lng + 180) / 360 * size, (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * size];
  }
  changeZoom(delta) {
    const next = Math.max(3, Math.min(18, this.zoom + delta));
    const ratio = 2 ** (next - this.zoom);
    this.center = this.center.map(n => n * ratio);
    this.zoom = next;
    this.render();
  }
  invalidateSize() { if (this.el.clientWidth && this.el.clientHeight) this.render(); }
  fitBounds(points) {
    if (!points.length || !this.el.clientWidth) return;
    for (let z = 14; z >= 3; z--) {
      const coords = points.map(p => this.project(p[0], p[1], z));
      const xs = coords.map(p => p[0]), ys = coords.map(p => p[1]);
      const l = Math.min(...xs), r = Math.max(...xs), t = Math.min(...ys), b = Math.max(...ys);
      if ((r-l < this.el.clientWidth - 90 && b-t < this.el.clientHeight - 140) || z === 3) {
        this.zoom = z; this.center = [(l+r)/2, (t+b)/2]; this.render(); return;
      }
    }
  }
  setItems(items, fit) {
    this.items = items.filter(p => Number.isFinite(p.lat) && Number.isFinite(p.lng));
    if (fit) this.fitBounds(this.items.map(p => [p.lat,p.lng]));
    this.render();
  }
  render() {
    const w = this.el.clientWidth, h = this.el.clientHeight;
    if (!w || !h) return;
    this.el.parentElement.querySelector('.map-cluster-list')?.remove();
    const left = this.center[0] - w/2, top = this.center[1] - h/2;
    const n = 2 ** this.zoom;
    const needed = new Set();
    for (let x = Math.floor(left/256); x <= Math.floor((left+w)/256); x++) {
      for (let y = Math.floor(top/256); y <= Math.floor((top+h)/256); y++) {
        if (y < 0 || y >= n) continue;
        const key = this.zoom + '/' + x + '/' + y;
        needed.add(key);
        let tile = this.tiles.querySelector('[data-key="' + key + '"]');
        if (!tile) {
          tile = document.createElement('img');
          tile.className = 'map-tile'; tile.dataset.key = key; tile.alt = ''; tile.draggable = false;
          tile.onload = () => { tile.dataset.loaded = '1'; this.updateNotice(); };
          const tilePath = this.zoom + '/' + ((x%n+n)%n) + '/' + y + '.png';
          tile.onerror = () => { tile.dataset.failed = '1'; this.updateNotice(); };
          tile.src = 'https://tile.openstreetmap.org/' + tilePath;
          this.tiles.append(tile);
        }
        tile.style.left = (x*256-left) + 'px'; tile.style.top = (y*256-top) + 'px';
      }
    }
    for (const tile of [...this.tiles.children]) if (!needed.has(tile.dataset.key)) tile.remove();
    this.updateNotice();
    this.pins.replaceChildren();
    const groups = [];
    for (const p of this.items) {
      const [x,y] = this.project(p.lat,p.lng,this.zoom);
      const pos = [x-left, y-top];
      const group = groups.find(g => Math.abs(g.x-pos[0]) < 80 && Math.abs(g.y-pos[1]) < 36);
      if (group) group.items.push(p);
      else groups.push({ x: pos[0], y: pos[1], items: [p] });
    }
    for (const group of groups) {
      const p = group.items[0];
      const button = document.createElement('button');
      button.style.left = group.x + 'px'; button.style.top = group.y + 'px';
      if (group.items.length > 1) {
        button.className = 'price-pin map-cluster';
        button.textContent = group.items.length + ' espacios';
        button.onclick = () => {
          if (this.zoom < 18) {
            this.center = [left + group.x, top + group.y].map(n => n * 4);
            this.zoom = Math.min(18, this.zoom + 2);
            if (this.zoom === 18) this.center = this.project(p.lat, p.lng, 18);
            this.render();
          } else {
            const list = document.createElement('div');
            list.className = 'map-cluster-list';
            const close = document.createElement('button');
            close.textContent = 'Cerrar';
            close.onclick = () => list.remove();
            list.append(close);
            for (const item of group.items) {
              const option = document.createElement('button');
              option.textContent = item.title + ' · ' + (item.inquiryOnly ? 'Consultar' : formatARS(item.pricePerHour));
              option.onclick = () => { list.remove(); this.onSelect(item); };
              list.append(option);
            }
            this.el.parentElement.append(list);
          }
        };
        this.pins.append(button);
        continue;
      }
      button.id = 'pin-' + p.id; button.className = 'price-pin';
      button.textContent = (p.inquiryOnly ? 'Consultar' : formatARS(p.pricePerHour));
      button.setAttribute('aria-label', p.title + ', ' + (p.inquiryOnly ? 'Consultar' : formatARS(p.pricePerHour)));
      button.onclick = () => this.onSelect(p);
      this.pins.append(button);
    }
  }
  updateNotice() {
    this.notice.hidden = !this.tiles.querySelector('[data-failed="1"]');
  }
}
