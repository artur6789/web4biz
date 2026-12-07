(() => {
  if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const rows = document.querySelectorAll('.about-benefits > li, .about-process > li, .technology-row');
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('about-row-entered');
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.15 });
  rows.forEach(row => observer.observe(row));
})();
