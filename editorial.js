const header = document.querySelector('header');
const menu = header.querySelector('button');
const nav = header.querySelector('nav');
const mobile = matchMedia('(max-width:720px)');

function setMenu(open) {
  menu.hidden = !mobile.matches;
  menu.setAttribute('aria-expanded', String(open));
  menu.textContent = open ? 'Close' : 'Menu';
}
setMenu(false);
mobile.addEventListener('change', () => setMenu(false));
menu.onclick = () => setMenu(menu.getAttribute('aria-expanded') !== 'true');
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});
header.addEventListener('focusout', event => {
  if (event.relatedTarget && !header.contains(event.relatedTarget)) setMenu(false);
});

const links = [...nav.querySelectorAll('a')];
const sections = links.map(link => document.querySelector(link.hash));
function trackSection() {
  header.classList.toggle('scrolled', scrollY > 0);
  const end = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
  const active = end ? links.length - 1 : sections.findLastIndex(s => s.getBoundingClientRect().top <= innerHeight * .32);
  links.forEach((link,i) => {
    if (i === active) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  });
}
trackSection();
addEventListener('scroll', trackSection, {passive:true});

const clock = document.querySelector('time');
const format = new Intl.DateTimeFormat('en-GB', {timeZone:'Europe/Istanbul',hour:'2-digit',minute:'2-digit'});
function updateClock() {
  clock.textContent = format.format(new Date());
}
updateClock();
setInterval(updateClock, 15000);
