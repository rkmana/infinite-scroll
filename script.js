const gallery = document.querySelector('#gallery');
const more = document.querySelector('#more');
const statusLine = document.querySelector('#status');
const count = document.querySelector('#count');
const seen = new Set();
let page = 1;
let loading = false;
let ended = false;
let observer;

function photoCard(photo, position) {
  const figure = document.createElement('figure');
  const link = document.createElement('a');
  link.href = photo.url;
  const frame = document.createElement('div');
  frame.className = 'frame';
  const img = document.createElement('img');
  img.alt = '';
  img.loading = position <= 3 ? 'eager' : 'lazy';
  img.decoding = 'async';
  img.onerror = () => frame.replaceChildren('Preview unavailable');
  img.src = 'https://picsum.photos/id/' + encodeURIComponent(photo.id) + '/800/600';
  frame.append(img);
  const caption = document.createElement('figcaption');
  const number = document.createElement('small');
  number.textContent = 'No. ' + String(position).padStart(3, '0');
  caption.append(photo.author, number);
  link.append(frame, caption);
  figure.append(link);
  return figure;
}

async function loadPage() {
  if (loading || ended) return;
  loading = true;
  observer?.unobserve(more);
  more.disabled = true;
  statusLine.textContent = 'Loading photographs…';
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch('https://picsum.photos/v2/list?page=' + page + '&limit=12', { signal: controller.signal });
    if (!response.ok) throw new Error('Request failed');
    const photos = await response.json();
    if (!Array.isArray(photos)) throw new Error('Invalid collection');
    for (const photo of photos) {
      if (seen.has(photo.id) || !photo.id || !/^https:\/\//.test(photo.url)) continue;
      gallery.append(photoCard(photo, seen.size + 1));
      seen.add(photo.id);
    }
    page++;
    count.textContent = seen.size + ' photographs';
    ended = photos.length < 12;
    more.hidden = ended;
    more.textContent = 'Load more';
    statusLine.textContent = ended ? 'End of the collection.' : '';
    if (!ended) observer?.observe(more);
  } catch {
    statusLine.textContent = 'The photographs could not be loaded.';
    more.textContent = 'Try again';
  } finally {
    clearTimeout(timer);
    loading = false;
    more.disabled = false;
  }
}

more.addEventListener('click', loadPage);
if ('IntersectionObserver' in window) {
  observer = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) loadPage();
  }, { rootMargin: '300px' });
}
loadPage();
