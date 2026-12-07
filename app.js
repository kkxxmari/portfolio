const doc = document.documentElement;
const nav = document.querySelector('#nav');
const menu = document.querySelector('.menu');
const navLinks = [...nav.querySelectorAll('a')];
function closeMenu() {
  nav.classList.remove('open');
  menu.setAttribute('aria-expanded', 'false');
}
menu.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menu.setAttribute('aria-expanded', String(open));
});
navLinks.forEach(link => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    closeMenu();
    menu.focus();
  }
});
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  doc.classList.add('animate');
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  }, {rootMargin: '0px 0px 40px 0px'});
  document.querySelectorAll('.reveal').forEach(element => observer.observe(element));
}
const sections = navLinks.map(link => document.querySelector(link.hash));
const progress = document.querySelector('.progress');
let queued = false;
function updateNavigation() {
  const scrollable = doc.scrollHeight - innerHeight;
  progress.style.transform = 'scaleX(' + (scrollable > 0 ? Math.min(1, Math.max(0, scrollY / scrollable)) : 0) + ')';
  const position = scrollY + Math.min(180, innerHeight * 0.35);
  const active = sections.findLastIndex(section => section.offsetTop <= position && position < section.offsetTop + section.offsetHeight);
  navLinks.forEach((link, index) => {
    if (index === active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
  queued = false;
}
const scheduleUpdate = () => {
  if (queued) return;
  queued = true;
  requestAnimationFrame(updateNavigation);
};
addEventListener('scroll', scheduleUpdate, {passive:true});
addEventListener('resize', scheduleUpdate);
document.addEventListener('toggle', scheduleUpdate, true);
addEventListener('load', scheduleUpdate);
updateNavigation();

const viewer = document.querySelector('.image-viewer');
if (viewer && typeof viewer.showModal === 'function') {
  doc.classList.add('has-image-viewer');
  const stage = viewer.querySelector('.viewer-stage');
  const image = viewer.querySelector('img');
  const caption = viewer.querySelector('figcaption');
  const previous = viewer.querySelector('.viewer-prev');
  const next = viewer.querySelector('.viewer-next');
  const links = [...document.querySelectorAll('main a[href^="assets/"]')].filter(link =>
    /\.(avif|gif|jpe?g|png|webp)$/i.test(link.pathname)
  );
  let group = [];
  let activeImage = 0;
  let trigger = null;

  function showImage(index) {
    activeImage = (index + group.length) % group.length;
    const link = group[activeImage];
    const label = link.closest('figure')?.querySelector('figcaption')?.textContent.trim()
      || link.querySelector('img')?.alt
      || link.textContent.trim();
    image.src = link.href;
    image.alt = link.querySelector('img')?.alt || label;
    caption.textContent = label;
  }

  for (const link of links) {
    link.dataset.imageViewer = '';
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      trigger = link;
      const project = link.closest('article, .story-feature');
      const projectLinks = project ? links.filter(item => project.contains(item)) : [link];
      const uniqueImages = new Map();
      for (const candidate of projectLinks) {
        if (!uniqueImages.has(candidate.href) || candidate.querySelector('img')) {
          uniqueImages.set(candidate.href, candidate);
        }
      }
      group = [...uniqueImages.values()];
      previous.hidden = next.hidden = group.length < 2;
      stage.classList.toggle('single', group.length < 2);
      showImage(group.findIndex(item => item.href === link.href));
      viewer.showModal();
    });
  }

  previous.addEventListener('click', () => showImage(activeImage - 1));
  next.addEventListener('click', () => showImage(activeImage + 1));
  viewer.addEventListener('keydown', event => {
    if (group.length < 2 || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    showImage(activeImage + (event.key === 'ArrowLeft' ? -1 : 1));
  });
  viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close();
  });
  viewer.addEventListener('close', () => {
    image.removeAttribute('src');
    trigger?.focus({preventScroll: true});
  });
}
