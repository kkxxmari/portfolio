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
