async function initGallery() {
  const grid = document.getElementById('gallery-grid');
  try {
    const res = await fetch('data/gallery.json');
    const images = await res.json();
    grid.innerHTML = images.map(renderGalleryItem).join('');
    grid.querySelectorAll('.gallery-item').forEach((item) => {
      item.addEventListener('click', () => openLightbox(item.querySelector('img')));
    });
  } catch (err) {
    grid.innerHTML = '<p class="error-text">Could not load gallery. Please refresh.</p>';
  }
}

function renderGalleryItem(image) {
  return `
    <figure class="gallery-item">
      <img src="${image.src}" alt="${image.alt}" loading="lazy" />
    </figure>
  `;
}

function openLightbox(imgEl) {
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  lightboxImg.src = imgEl.src;
  lightboxImg.alt = imgEl.alt;
  lightbox.hidden = false;
}

function closeLightbox() {
  const lightbox = document.getElementById('lightbox');
  lightbox.hidden = true;
}

document.addEventListener('DOMContentLoaded', () => {
  initNav();
  initGallery();
  document.getElementById('lightboxClose').addEventListener('click', closeLightbox);
  document.getElementById('lightbox').addEventListener('click', (e) => {
    if (e.target.id === 'lightbox') closeLightbox();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeLightbox();
  });
});
