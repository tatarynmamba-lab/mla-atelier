(() => {
  const cuts = {classic: 'Классика', oversize: 'Оверсайз', cropped: 'Укороченная', elbow: 'Рукав до локтя'};
  const sizes = ['S', 'XL'];
  const views = {front: 'Спереди', back: 'Со спины'};
  const storageKey = 'mla-mannequin-draft-v1';
  const state = {garment: 'tee', cut: 'classic', size: 'S', back: false};

  function applySelection(selection) {
    if (!selection || typeof selection !== 'object') return;
    if (Object.hasOwn(FITTING_SKETCHES, selection.garment)) state.garment = selection.garment;
    if (Object.hasOwn(cuts, selection.cut)) state.cut = selection.cut;
    if (sizes.includes(selection.size)) state.size = selection.size;
    if (typeof selection.back === 'boolean') state.back = selection.back;
  }

  try { applySelection(JSON.parse(localStorage.getItem(storageKey))); } catch {}
  const params = new URLSearchParams(location.search);
  applySelection({garment: params.get('garment'), cut: params.get('cut'), size: params.get('size'),
    back: params.has('view') ? params.get('view') === 'back' : undefined});

  const photoLink = document.querySelector('#photo-link');
  function draw() {
    const {garment, cut, size, back} = state;
    photoLink.hash = new URLSearchParams({mode: 'photo', garment, cut, size});
    const config = {cut, size, body: 'straight', print: 'plain', color: FITTING_SKETCHES.tee.color,
      silhouette: garment === 'tee' && cut === 'elbow' ? 'tapered' : 'straight'};
    document.querySelector('#preview').replaceChildren(Mannequin({config, sketch: garment, back}));
    document.querySelector('#caption').textContent = `${garment === 'tee' ? cuts[cut] : FITTING_SKETCHES[garment].label} · ${size}`;
    document.querySelector('#cut-selector').hidden = garment !== 'tee';
    for (const button of document.querySelectorAll('button[data-field]')) {
      const field = button.dataset.field;
      const value = field === 'back' ? (back ? 'back' : 'front') : state[field];
      button.setAttribute('aria-pressed', String(button.value === value));
    }
  }

  function addOptions(id, field, options) {
    const group = document.getElementById(id);
    for (const [value, label] of Object.entries(options)) {
      const button = document.createElement('button');
      button.type = 'button';
      button.value = value;
      button.dataset.field = field;
      if (field === 'garment') {
        const image = document.createElement('img');
        image.src = `sketches/${value}.webp`;
        image.width = 90;
        image.height = 63;
        image.alt = '';
        button.append(image);
      }
      button.append(label);
      button.addEventListener('click', () => {
        state[field] = field === 'back' ? value === 'back' : value;
        try { localStorage.setItem(storageKey, JSON.stringify(state)); } catch {}
        draw();
      });
      group.append(button);
    }
  }

  addOptions('garments', 'garment', Object.fromEntries(Object.entries(FITTING_SKETCHES).map(([id, sketch]) => [id, sketch.label])));
  addOptions('cuts', 'cut', cuts);
  addOptions('sizes', 'size', Object.fromEntries(sizes.map(size => [size, size])));
  addOptions('views', 'back', views);
  draw();
})();
