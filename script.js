// Show selected page
const navButtons = document.querySelectorAll('#mainnav button');
const pages = document.querySelectorAll('.page');

function showPage(id) {
  pages.forEach(p => p.classList.toggle('active', p.id === id));
  navButtons.forEach(b => b.classList.toggle('active', b.dataset.target === id));
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

navButtons.forEach(btn => {
  btn.addEventListener('click', () => showPage(btn.dataset.target));
});

const modal = document.getElementById('image-modal');
const modalImg = document.getElementById('modal-img');
const modalClose = document.getElementById('modal-close');
const modalPrev = document.querySelector('.modal-prev');
const modalNext = document.querySelector('.modal-next');

let activeSourceImg = null;
let modalImages = [];
let modalIndex = 0;

function getImageListFor(img) {
  const container = img.closest('.carousel-container');
  const rawList = container?.getAttribute('data-images') || img.getAttribute('data-images') || '';
  const parsed = rawList.split(',').map(src => src.trim()).filter(Boolean);

  if (parsed.length > 0) {
    return parsed;
  }

  const fallbackSrc = img.getAttribute('src') || img.currentSrc || '';
  return fallbackSrc ? [fallbackSrc] : [];
}

function updateModalArrowVisibility() {
  const hasMultiple = modalImages.length > 1;
  if (modalPrev) modalPrev.style.display = hasMultiple ? '' : 'none';
  if (modalNext) modalNext.style.display = hasMultiple ? '' : 'none';
}

function renderModalSlide() {
  if (!modalImages.length) return;

  const currentSrc = modalImages[modalIndex];
  modalImg.src = currentSrc;
  modalImg.alt = modalImages.length > 1 ? `Exam ${modalIndex + 1}` : (activeSourceImg?.alt || 'Full View');

  // Keep the underlying card image & data-index in sync when stepping slides
  if (activeSourceImg && activeSourceImg.classList.contains('card-img')) {
    activeSourceImg.src = currentSrc;
    if (modalImages.length > 1) {
      activeSourceImg.alt = `Exam ${modalIndex + 1}`;
    }
    const container = activeSourceImg.closest('.carousel-container');
    if (container) {
      container.setAttribute('data-index', String(modalIndex));
    }
  }

  updateModalArrowVisibility();
}

function openModal(img) {
  activeSourceImg = img;
  modalImages = getImageListFor(img);

  const currentSrc = (img.getAttribute('src') || img.currentSrc || '').trim();
  const foundIndex = modalImages.indexOf(currentSrc);
  modalIndex = foundIndex >= 0 ? foundIndex : 0;

  renderModalSlide();
  modal.classList.add('active');
  if (modalClose) modalClose.focus();
}

function stepModal(direction) {
  if (!modal.classList.contains('active') || modalImages.length <= 1) return;
  modalIndex = (modalIndex + direction + modalImages.length) % modalImages.length;
  renderModalSlide();
}

function closeModal() {
  modal.classList.remove('active');
  activeSourceImg = null;
}

document.addEventListener('click', (e) => {
  // Ignore clicks on card carousel buttons so they only step the card
  if (e.target.closest('.nav-btn')) return;

  const img = e.target.closest('.card-img, .hero-img');
  if (img) openModal(img);
});

document.querySelectorAll('.card-img, .hero-img').forEach(img => {
  img.setAttribute('tabindex', '0');
  img.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openModal(img);
    }
  });
});

function changeImage(button, direction) {
  const container = button.closest('.carousel-container') || button.parentElement;
  const img = container.querySelector('.card-img');

  const rawImages = container.getAttribute('data-images') || img.getAttribute('data-images') || img.getAttribute('src') || '';
  const images = rawImages.split(',').map(src => src.trim()).filter(Boolean);
  if (!images.length) return;

  const parsedIndex = parseInt(container.getAttribute('data-index'), 10);
  const currentAttrIndex = Number.isNaN(parsedIndex)
    ? Math.max(0, images.indexOf((img.getAttribute('src') || '').trim()))
    : parsedIndex;

  const nextIndex = (currentAttrIndex + direction + images.length) % images.length;

  img.src = images[nextIndex];
  img.alt = `Exam ${nextIndex + 1}`;
  container.setAttribute('data-index', String(nextIndex));

  // If the modal is currently viewing this card's images, keep it synced too
  if (modal.classList.contains('active') && activeSourceImg === img) {
    modalImages = images;
    modalIndex = nextIndex;
    renderModalSlide();
  }
}

if (modalPrev) {
  modalPrev.addEventListener('click', (e) => {
    e.stopPropagation();
    stepModal(-1);
  });
}

if (modalNext) {
  modalNext.addEventListener('click', (e) => {
    e.stopPropagation();
    stepModal(1);
  });
}

if (modalClose) {
  modalClose.addEventListener('click', closeModal);
  modalClose.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      closeModal();
    }
  });
}

modal.addEventListener('click', (e) => {
  if (e.target === modal) closeModal();
});

document.addEventListener('keydown', (e) => {
  if (!modal.classList.contains('active')) return;

  if (e.key === 'Escape') {
    closeModal();
  } else if (e.key === 'ArrowLeft') {
    e.preventDefault();
    stepModal(-1);
  } else if (e.key === 'ArrowRight') {
    e.preventDefault();
    stepModal(1);
  }
});
