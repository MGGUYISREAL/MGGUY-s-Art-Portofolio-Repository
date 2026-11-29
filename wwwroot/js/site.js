const mobileMenuBtn = document.getElementById('mobile-menu-btn');
const mobileMenu = document.getElementById('mobile-menu');
const modal = document.getElementById('image-modal');
const modalImg = document.getElementById('modal-img');
const modalVideo = document.getElementById('modal-video');
const modalClose = document.getElementById('modal-close');
const modalPrevious = document.getElementById('modal-previous');
const modalNext = document.getElementById('modal-next');
const galleryImages = Array.from(document.querySelectorAll('[data-image-src]'));
let currentImageIndex = -1;

const scrollObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            observer.unobserve(entry.target);
        }
    });
}, { root: null, rootMargin: '0px', threshold: 0.15 });

function closeMobileMenu() {
    if (!mobileMenu || !mobileMenuBtn) return;

    mobileMenu.classList.add('hidden');
    mobileMenu.classList.remove('flex');
    mobileMenuBtn.setAttribute('aria-expanded', 'false');
}

function setModalMedia(src, alt, mediaType) {
    if (mediaType === 'video') {
        modalImg.classList.add('hidden');
        modalVideo.classList.remove('hidden');
        modalVideo.src = src;
        modalVideo.load();
        modalVideo.play().catch(() => { });
    } else {
        modalVideo.pause();
        modalVideo.removeAttribute('src');
        modalVideo.load();
        modalVideo.classList.add('hidden');
        modalImg.classList.remove('hidden');
        modalImg.src = src;
        modalImg.alt = alt;
    }
}

function openModal(src, alt, mediaType, index) {
    if (!modal || !modalImg || !modalVideo) return;

    currentImageIndex = index;
    setModalMedia(src, alt, mediaType);
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    void modal.offsetWidth;
    modal.classList.remove('opacity-0');
    modalImg.classList.remove('scale-95');
    modalImg.classList.add('scale-100');
    modalVideo.classList.remove('scale-95');
    modalVideo.classList.add('scale-100');
    document.body.style.overflow = 'hidden';
}

function showAdjacentImage(direction) {
    if (galleryImages.length === 0) return;

    currentImageIndex = (currentImageIndex + direction + galleryImages.length) % galleryImages.length;
    const imageButton = galleryImages[currentImageIndex];
    setModalMedia(imageButton.dataset.imageSrc, imageButton.dataset.imageAlt || 'Expanded artwork', imageButton.dataset.mediaType);
}

function closeModal() {
    if (!modal || !modalImg || !modalVideo) return;

    modal.classList.add('opacity-0');
    modalImg.classList.remove('scale-100');
    modalImg.classList.add('scale-95');
    modalVideo.pause();
    modalVideo.classList.remove('scale-100');
    modalVideo.classList.add('scale-95');
    window.setTimeout(() => {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
        modalImg.src = '';
        modalVideo.removeAttribute('src');
        modalVideo.load();
        document.body.style.overflow = '';
    }, 300);
}

if (mobileMenuBtn && mobileMenu) {
    mobileMenuBtn.addEventListener('click', () => {
        const isOpen = mobileMenu.classList.toggle('hidden') === false;
        mobileMenu.classList.toggle('flex', isOpen);
        mobileMenuBtn.setAttribute('aria-expanded', String(isOpen));
    });

    document.querySelectorAll('.mobile-link').forEach(link => link.addEventListener('click', closeMobileMenu));
}

galleryImages.forEach((imageButton, index) => {
    imageButton.addEventListener('click', () => openModal(
        imageButton.dataset.imageSrc,
        imageButton.dataset.imageAlt || 'Expanded artwork',
        imageButton.dataset.mediaType,
        index));
});

if (modal && modalImg && modalVideo && modalClose && modalPrevious && modalNext) {
    modalClose.addEventListener('click', closeModal);
    modalPrevious.addEventListener('click', () => showAdjacentImage(-1));
    modalNext.addEventListener('click', () => showAdjacentImage(1));
    modal.addEventListener('click', event => { if (event.target === modal) closeModal(); });
    modalImg.addEventListener('click', event => event.stopPropagation());
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && !modal.classList.contains('hidden')) closeModal();
        if (event.key === 'ArrowLeft' && !modal.classList.contains('hidden')) showAdjacentImage(-1);
        if (event.key === 'ArrowRight' && !modal.classList.contains('hidden')) showAdjacentImage(1);
    });
}

window.addEventListener('load', () => {
    document.querySelectorAll('.reveal-element').forEach(element => scrollObserver.observe(element));
});