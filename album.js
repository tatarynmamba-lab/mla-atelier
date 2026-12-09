const gallery = new URL('https://mla-atelier-album.tatarynmamba.chatgpt.site/');
const photos = document.querySelector('#photos');
const statusText = document.querySelector('#status');
const retry = document.querySelector('#retry');
let currentRequest = 0;
let lastListing = null;

function mediaUrl(path) {
  if (typeof path !== 'string' || !path) return null;
  try {
    const url = new URL(path, gallery);
    if (url.origin === gallery.origin && url.pathname.startsWith('/media/')) {
      return url.href;
    }
  } catch {
    // An invalid link must not prevent the rest of the album from loading.
  }
  return null;
}

function photoCard(item) {
  const card = document.createElement('figure');
  if (item.video) {
    const video = document.createElement('video');
    video.controls = true;
    video.playsInline = true;
    video.preload = 'none';
    video.src = item.src;
    if (item.thumb) video.poster = item.thumb;
    video.setAttribute('aria-label', item.title);
    card.append(video);
  } else {
    const link = document.createElement('a');
    const image = document.createElement('img');
    image.src = item.thumb || item.src;
    image.alt = item.title;
    image.loading = 'lazy';
    image.decoding = 'async';
    link.href = item.src;
    link.append(image);
    card.append(link);
  }
  const caption = document.createElement('figcaption');
  caption.textContent = item.title;
  card.append(caption);
  return card;
}

async function refreshAlbum() {
  const request = ++currentRequest;
  try {
    const response = await fetch(new URL('catalog.json', gallery), {
      cache: 'no-store',
      credentials: 'omit'
    });
    if (!response.ok) throw new Error('Catalogue unavailable');
    const catalog = await response.json();
    if (!Array.isArray(catalog)) throw new Error('Invalid catalogue');

    const listing = [];
    for (const item of catalog) {
      if (item?.folder !== 'site') continue;
      const src = mediaUrl(item.src);
      if (!src) continue;
      const video = item.type === 'video' || item.group === 'video';
      listing.push({
        src,
        thumb: mediaUrl(item.thumb) || mediaUrl(item.poster),
        title: item.title || (video ? 'Видео MLA' : 'Фотография MLA'),
        video
      });
    }
    if (request !== currentRequest) return;
    const serialized = JSON.stringify(listing);
    if (lastListing !== serialized) {
      photos.replaceChildren(...listing.map(photoCard));
      lastListing = serialized;
    }
    statusText.textContent = listing.length ? '' : 'В альбоме пока нет фотографий.';
    retry.hidden = true;
  } catch {
    if (request !== currentRequest) return;
    photos.replaceChildren();
    lastListing = null;
    statusText.textContent = 'Не удалось загрузить альбом. Проверьте подключение к интернету.';
    retry.hidden = false;
  }
}

retry.addEventListener('click', refreshAlbum);
window.addEventListener('pageshow', refreshAlbum);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) refreshAlbum();
});
window.setInterval(() => {
  if (!document.hidden) refreshAlbum();
}, 60_000);
