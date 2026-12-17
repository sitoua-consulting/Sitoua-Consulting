// SITOUA CONSULTING — petites animations, sans librairie externe.

const EN = document.documentElement.lang === 'en';

// En-tête : fond qui apparaît au défilement
const header = document.querySelector('.header');
const onScrollHeader = () => header && header.classList.toggle('scrolled', window.scrollY > 40);
window.addEventListener('scroll', onScrollHeader, { passive: true });
onScrollHeader();

// Menu mobile
const menuBtn = document.querySelector('.menu-btn');
const nav = document.querySelector('.nav');
if (menuBtn && nav) {
  menuBtn.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    header.classList.toggle('menu-open', open);
    menuBtn.textContent = open ? (EN ? 'Close' : 'Fermer') : 'Menu';
  });
}

// Apparition une à une : chaque élément .reveal entre l'un après l'autre
const reveals = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const delay = Number(el.dataset.delay || 0);
      setTimeout(() => el.classList.add('in'), delay);
      io.unobserve(el);
    });
  }, { threshold: 0.15 });
  reveals.forEach((el) => io.observe(el));
} else {
  reveals.forEach((el) => el.classList.add('in'));
}

// Bande d'images : glisse doucement de gauche à droite avec le défilement
const track = document.querySelector('.reel-track');
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (track && !reduce) {
  const reel = track.parentElement;
  const move = () => {
    const r = reel.getBoundingClientRect();
    const progress = (window.innerHeight - r.top) / (window.innerHeight + r.height); // 0 → 1
    const max = Math.max(0, track.scrollWidth - window.innerWidth);
    track.style.transform = `translateX(${-Math.min(1, Math.max(0, progress)) * max}px)`;
  };
  window.addEventListener('scroll', move, { passive: true });
  window.addEventListener('resize', move);
  move();
}

// Services : la carte du dessous recule légèrement quand la suivante la recouvre
const cards = [...document.querySelectorAll('.card')];
if (cards.length && !reduce) {
  const shrink = () => {
    cards.forEach((card, i) => {
      const next = cards[i + 1];
      if (!next) return;
      const overlap = card.getBoundingClientRect().bottom - next.getBoundingClientRect().top;
      const p = Math.min(1, Math.max(0, overlap / card.offsetHeight));
      card.style.transform = `scale(${1 - p * 0.05})`;
      card.style.filter = `brightness(${1 - p * 0.15})`;
    });
  };
  window.addEventListener('scroll', shrink, { passive: true });
  shrink();
}

// Contact : choisir un parcours remplit le formulaire
const paths = document.querySelectorAll('.path');
const select = document.querySelector('.form select[name="moment"]');
const momentLabel = document.querySelector('.form-moment');
const setMoment = (m) => {
  paths.forEach((p) => p.classList.toggle('selected', p.dataset.moment === m));
  if (select) select.value = m;
  if (momentLabel) momentLabel.textContent = m;
};
if (paths.length) {
  setMoment(paths[0].dataset.moment);
  paths.forEach((p) => p.addEventListener('click', () => {
    setMoment(p.dataset.moment);
    document.getElementById('formulaire').scrollIntoView({ behavior: 'smooth' });
  }));
  if (select) select.addEventListener('change', () => setMoment(select.value));
}

// Envoi du formulaire (Formspree)
const form = document.querySelector('.form');
if (form) {
  const note = form.querySelector('.form-note');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (form.action.includes('VOTRE_ID')) {
      note.textContent = EN ? "Preview only: the form will be connected to your email when the site goes live." : "Aperçu seulement : le formulaire sera relié à votre courriel lors de la mise en ligne.";
      return;
    }
    note.textContent = EN ? 'Sending…' : 'Envoi en cours…';
    try {
      const r = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
      if (!r.ok) throw new Error();
      form.reset(); setMoment(paths[0].dataset.moment);
      note.textContent = EN ? 'Thank you! Your inquiry has been sent. We will reply within 48 hours.' : 'Merci ! Votre demande a bien été envoyée. Nous vous répondrons dans les 48 heures.';
    } catch {
      note.textContent = EN ? 'Sending failed. Please write to us directly at info@sitouaconsulting.com.' : "L'envoi n'a pas fonctionné. Écrivez-nous directement à info@sitouaconsulting.com.";
    }
  });
}

// Accueil : les photos changent toutes les 5 secondes
const slides = document.querySelectorAll('.hero-photo .slide');
if (slides.length > 1 && !reduce) {
  let cur = 0;
  setInterval(() => {
    slides[cur].classList.remove('on');
    cur = (cur + 1) % slides.length;
    slides[cur].classList.add('on');
  }, 5000);
}

// Menu mobile : se referme quand on choisit une section
document.querySelectorAll('.nav a').forEach((a) => a.addEventListener('click', () => {
  if (nav && nav.classList.contains('open')) {
    nav.classList.remove('open'); header.classList.remove('menu-open');
    if (menuBtn) menuBtn.textContent = 'Menu';
  }
}));
