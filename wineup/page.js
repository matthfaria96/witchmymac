// Abas de capturas da página do Wineup: cada .wu-tabset tem botões [role=tab] e painéis .wu-panel.
// Setas esquerda/direita trocam de aba, como num seletor do macOS.
(function () {
  document.querySelectorAll('.wu-tabset').forEach((set) => {
    const tabs = Array.from(set.querySelectorAll('[role=tab]'));
    const panels = Array.from(set.querySelectorAll('.wu-panel'));
    const select = (index) => {
      tabs.forEach((tab, i) => {
        const on = i === index;
        tab.setAttribute('aria-selected', String(on));
        tab.tabIndex = on ? 0 : -1;
        panels[i].hidden = !on;
      });
    };
    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => select(i));
      tab.addEventListener('keydown', (event) => {
        if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
        const next = (i + (event.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length;
        select(next);
        tabs[next].focus();
      });
    });
    // data-default: aba que abre selecionada (índice, começa em 0).
    select(Number(set.dataset.default) || 0);
  });
})();

// Tour: os passos do app, com o vídeo de cada um no idioma da página. O vídeo só toca quando está à vista
// e, com "Reduzir movimento", fica parado na imagem do passo.
(function () {
  const tour = document.querySelector('.wu-tour');
  if (!tour) return;
  const video = tour.querySelector('video');
  const pages = Array.from(tour.querySelectorAll('.wu-tour-page'));
  const dots = Array.from(tour.querySelectorAll('.wu-tour-dots button'));
  const back = tour.querySelector('[data-tour=back]');
  const next = tour.querySelector('[data-tour=next]');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let index = 0;
  let visible = false;

  const play = () => { if (visible && !still) video.play().catch(() => {}); };
  const load = () => {
    const lang = { 'pt-BR': 'pt', es: 'es', ru: 'ru' }[document.documentElement.lang] || 'en';
    const base = `../assets/tour/wineup/${lang}/${pages[index].dataset.step}`;
    if (video.dataset.base === base) return;
    video.dataset.base = base;
    video.poster = `${base}.jpg`;
    video.src = `${base}.mp4`;
    play();
  };
  const go = (to) => {
    index = (to + pages.length) % pages.length;
    pages.forEach((page, i) => { page.hidden = i !== index; });
    dots.forEach((dot, i) => (i === index ? dot.setAttribute('aria-current', 'step') : dot.removeAttribute('aria-current')));
    back.disabled = index === 0;
    load();
  };
  back.addEventListener('click', () => go(index - 1));
  // No último passo, Continuar volta ao começo.
  next.addEventListener('click', () => go(index + 1));
  dots.forEach((dot, i) => dot.addEventListener('click', () => go(i)));
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) { load(); play(); } else { video.pause(); }
  }, { rootMargin: '120px' }).observe(tour);
  // O idioma muda no seletor: troca o vídeo também.
  new MutationObserver(() => { if (video.dataset.base) load(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
})();
