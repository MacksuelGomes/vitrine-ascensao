// Progresso + capítulos do scroll storytelling + reveals
const bar = document.getElementById('progressBar');
const story = document.getElementById('story');
const chapters = [...document.querySelectorAll('.chapter')];

function onScroll() {
  const max = document.documentElement.scrollHeight - innerHeight;
  bar.style.width = (max > 0 ? (scrollY / max) * 100 : 0) + '%';

  const r = story.getBoundingClientRect();
  const total = story.offsetHeight - innerHeight;
  const p = Math.min(1, Math.max(0, -r.top / total));
  const step = Math.min(chapters.length - 1, Math.floor(p * chapters.length));
  story.dataset.step = step;
  chapters.forEach((c, i) => c.classList.toggle('active', i === step));
}
addEventListener('scroll', onScroll, { passive: true });
onScroll();

const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
}), { threshold: 0.18 });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));
