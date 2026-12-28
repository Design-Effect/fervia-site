/* Boustane, la page des testeurs : le bouton suit le pouce tant que ni celui du premier écran ni le formulaire ne sont à l'écran. Le formulaire est dans ../page.js. */
(() => {
  'use strict';
  if (!('IntersectionObserver' in window)) return;
  const vus = new Set();
  const suivre = new IntersectionObserver((entrees) => {
    for (const e of entrees) if (e.isIntersecting) vus.add(e.target); else vus.delete(e.target);
    document.body.classList.toggle('pouce-la', !vus.size);
  });
  for (const e of [document.querySelector('.invite .bouton'), document.querySelector('.arrivee'), document.querySelector('.pied')]) suivre.observe(e);
})();
