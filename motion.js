(() => {
  const root = document.documentElement;
  const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
  const flow = document.querySelector('.flow');
  const steps = [...flow.querySelectorAll('[data-detail]')];
  const detail = document.querySelector('#flow-detail');
  const play = flow.querySelector('.flow-play');
  let timer;
  let frame = 0;

  function showStep(index) {
    steps.forEach((step, number) => {
      step.setAttribute('aria-pressed', String(index === number));
      step.classList.toggle('complete', number < index);
    });
    flow.style.setProperty('--flow-progress', String(index / (steps.length - 1)));
    detail.textContent = steps[index].dataset.detail;
  }

  function stopFlow() {
    window.clearTimeout(timer);
  }

  function playFlow(announce) {
    stopFlow();
    detail.setAttribute('aria-live', announce ? 'polite' : 'off');
    showStep(0);
    let index = 0;
    function advance() {
      showStep(++index);
      if (index < steps.length - 1) timer = window.setTimeout(advance, 1200);
    }
    timer = window.setTimeout(advance, 1200);
    play.textContent = 'Replay flow';
  }

  steps.forEach((step, index) => {
    step.disabled = false;
    step.addEventListener('click', () => {
      stopFlow();
      flowObserver?.disconnect();
      detail.setAttribute('aria-live', 'polite');
      showStep(index);
    });
  });
  showStep(0);
  play.hidden = false;
  play.addEventListener('click', () => {
    flowObserver?.disconnect();
    playFlow(true);
  });

  function updateProgress() {
    frame = 0;
    const max = root.scrollHeight - root.clientHeight;
    const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    root.style.setProperty('--page-progress', String(progress));
  }

  function queueProgress() {
    if (!frame) frame = window.requestAnimationFrame(updateProgress);
  }

  window.addEventListener('scroll', queueProgress, { passive: true });
  window.addEventListener('resize', queueProgress);
  queueProgress();

  let flowObserver;
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        if (motion.matches) entry.target.classList.add('revealed');
        revealObserver.unobserve(entry.target);
      }
    }, { threshold: 0.12 });
    document.querySelectorAll('[data-reveal]').forEach((element) => revealObserver.observe(element));

    flowObserver = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      flowObserver.disconnect();
      if (motion.matches) playFlow(false);
    }, { threshold: 0.55 });
    flowObserver.observe(flow);
  }

  motion.addEventListener('change', () => {
    if (!motion.matches) stopFlow();
  });
})();
