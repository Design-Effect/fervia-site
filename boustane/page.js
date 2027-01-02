/* Boustane, la page d'inscription. Aucun cookie, aucun stockage, aucune mesure : la page ne garde rien et n'envoie que ce formulaire.
   L’adresse d’envoi se lit dans action="" du premier formulaire (index.html), c’est le seul réglage. */
(() => {
  'use strict';
  const PAGE = document.querySelector('link[rel="canonical"]').href;
  const SECOURS = 'contact@fervia.be';
  const PARTAGE = `As-salamou alaykoum,\nje viens de m’inscrire pour Boustane, le jardin des familles musulmanes : une application avec des dessins animés, des jeux, l’arabe et le Coran, sans publicité ni musique, pour les enfants et pour les adultes.\nElle n’est pas encore sortie. L’inscription est gratuite, et ceux qui s’inscrivent avant la sortie sont membres fondateurs.\nC’est ici : ${PAGE}`;
  const ATTENTE = 15000;
  const FORME = /^[^\s@,;<>()"]+@[^\s@,;<>()"]+\.[^\s@,;<>()".]{2,}$/;

  /* Une faute de frappe dans l'adresse, c'est une inscription perdue sans que personne ne le sache : on propose, on n'impose jamais. */
  const CONNUS = ['gmail', 'hotmail', 'outlook', 'yahoo', 'icloud'];
  const VRAIS = ['mail', 'email', 'ymail', 'gmx', 'live', 'me', 'mac', 'msn', 'aol', 'free', 'orange', 'sfr', 'proton', 'icloud', 'laposte', 'skynet', 'telenet', 'proximus', 'voo'];
  const ecart = (a, b) => {
    const t = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
    for (let j = 1; j <= b.length; j++) t[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
      t[i][j] = Math.min(t[i - 1][j] + 1, t[i][j - 1] + 1, t[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) t[i][j] = Math.min(t[i][j], t[i - 2][j - 2] + 1);
    }
    return t[a.length][b.length];
  };
  const corriger = (adresse) => {
    const [, avant, nom, fin] = adresse.toLowerCase().match(/^(.+)@([^.@]+)\.([^@]+)$/) || [];
    if (!nom) return null;
    let n = nom; let f = fin;
    if (!CONNUS.includes(n) && !VRAIS.includes(n)) n = CONNUS.find((c) => ecart(n, c) <= (c.length > 5 ? 2 : 1)) || n;
    if (/^(con|cm|co|om|vom|xom|cmo|ocm|comm|coml|c0m)$/.test(f) && CONNUS.includes(n)) f = 'com';
    if (n === 'gmail' && f !== 'com') f = 'com';
    const mieux = `${avant}@${n}.${f}`;
    return mieux === adresse.toLowerCase() ? null : mieux;
  };

  const monter = (carte) => {
    const forme = carte.querySelector('.formulaire');
    const merci = carte.querySelector('.merci');
    const $ = (s) => carte.querySelector(s);
    const courriel = forme.elements.EMAIL;
    const bouton = $('.bouton[type="submit"]');
    const proposition = $('.proposition');
    const telephone = () => forme.elements.BT_TELEPHONE.value;
    const essai = () => forme.elements.BT_TEST.checked;

    const dire = (champ, texte) => {
      const zone = champ === 'courriel' ? $('[id^="erreur-courriel"]') : $('[id^="erreur-telephone"]');
      zone.textContent = texte || ''; zone.hidden = !texte;
      const cibles = champ === 'courriel' ? [courriel] : [...forme.elements.BT_TELEPHONE];
      for (const c of cibles) if (texte) c.setAttribute('aria-invalid', 'true'); else c.removeAttribute('aria-invalid');
    };
    const juger = () => {
      const v = courriel.value.trim();
      return !v ? 'Écrivez votre adresse e‑mail.' : !FORME.test(v) ? 'Cette adresse est incomplète. Elle ressemble à nom@exemple.com.' : '';
    };
    const proposer = () => {
      const mieux = FORME.test(courriel.value.trim()) ? corriger(courriel.value.trim()) : null;
      proposition.replaceChildren(); proposition.hidden = !mieux;
      if (!mieux) return;
      const oui = Object.assign(document.createElement('button'), { type: 'button', className: 'lien', textContent: mieux });
      oui.addEventListener('click', () => { courriel.value = mieux; proposer(); courriel.focus(); });
      proposition.append('Vouliez-vous écrire ', oui, ' ?');
    };
    /* Le test demandé sur Android : le champ demande l'adresse Gmail, et la promesse parle du lien du test. */
    const deux = [...carte.querySelectorAll('[data-essai]')].map((e) => [e, e.textContent, e.dataset.essai]);
    const notes = () => {
      for (const n of carte.querySelectorAll('.note')) n.hidden = !(essai() && telephone() === n.dataset.pour);
      for (const [e, sans, avec] of deux) e.textContent = essai() && telephone() === 'Android' ? avec : sans;
    };

    courriel.addEventListener('blur', () => { if (courriel.value.trim()) { dire('courriel', juger()); proposer(); } });
    courriel.addEventListener('input', () => { if (courriel.hasAttribute('aria-invalid') && !juger()) dire('courriel', ''); if (!proposition.hidden) proposer(); });
    forme.addEventListener('change', (e) => { if (e.target.name === 'BT_TELEPHONE') dire('telephone', ''); notes(); });

    const panne = (texte) => {
      const corps = `Bonjour,\n\nJe souhaite m’inscrire à la liste de Boustane.\n\nMon adresse : ${courriel.value.trim()}\nMon téléphone : ${telephone()}\nJe veux la tester : ${essai() ? 'oui' : 'non'}\n`;
      $('.panne-dit').textContent = texte;
      $('.panne-lien').href = `mailto:${SECOURS}?subject=${encodeURIComponent('Inscription Boustane')}&body=${encodeURIComponent(corps)}`;
      bouton.firstElementChild.textContent = 'Réessayer'; $('.panne').hidden = false; $('.panne').focus({ preventScroll: true }); $('.panne').scrollIntoView({ block: 'center' });
    };
    const occupe = (oui) => { bouton.disabled = oui; bouton.firstElementChild.textContent = oui ? 'Envoi en cours' : 'Je m’inscris'; forme.setAttribute('aria-busy', String(oui)); };

    const envoyer = async () => {
      const donnees = new FormData(forme);
      donnees.set('EMAIL', courriel.value.trim());
      donnees.set('BT_TEST', essai() ? 'oui' : 'non');
      const garde = new AbortController(); const minuterie = setTimeout(() => garde.abort(), ATTENTE);
      try {
        const r = await fetch(`${forme.getAttribute('action')}?isAjax=1`, { method: 'POST', body: donnees, signal: garde.signal, credentials: 'omit', referrerPolicy: 'no-referrer' });
        const rendu = await r.json();
        return r.ok && rendu.success === true;
      } finally { clearTimeout(minuterie); }
    };

    forme.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (bouton.disabled) return;
      $('.panne').hidden = true;
      const faute = juger(); dire('courriel', faute); dire('telephone', telephone() ? '' : 'Choisissez Android ou iPhone.');
      if (faute) { courriel.focus(); return; }
      if (!telephone()) { forme.elements.BT_TELEPHONE[0].focus(); return; }
      const encore = 'Votre adresse est toujours là : réessayez dans un instant, ou envoyez-la-moi par e‑mail.';
      // le piège à robots est rempli, ou le réglage manque : on ne fait jamais semblant d'avoir inscrit quelqu'un
      if (forme.elements.email_address_check.value || !/^https?:\/\//.test(forme.getAttribute('action'))) { panne(encore); return; }
      if (navigator.onLine === false) { panne('Votre téléphone semble hors connexion. Votre adresse est toujours là : réessayez une fois le réseau revenu.'); return; }
      occupe(true);
      let bon = false;
      try { bon = await envoyer(); } catch { bon = false; }
      occupe(false);
      if (!bon) { panne(encore); return; }
      for (const c of cartes) c.remercier(courriel.value.trim(), essai() && telephone() === 'Android');
      merci.querySelector('.merci-titre').focus({ preventScroll: true });
      carte.scrollIntoView({ block: 'start' });
    });

    merci.querySelector('[data-geste="whatsapp"]').href = `https://wa.me/?text=${encodeURIComponent(PARTAGE)}`;
    merci.querySelector('[data-geste="copier"]').addEventListener('click', async () => {
      const dit = $('.copie');
      try { await navigator.clipboard.writeText(PAGE); dit.textContent = 'Lien copié.'; } catch { dit.textContent = PAGE; }
    });
    merci.querySelector('[data-geste="recommencer"]').addEventListener('click', () => { for (const c of cartes) c.recommencer(); courriel.focus(); });

    /* Le téléphone qui ouvre la page est coché d'avance : un geste de moins, visible, et qui se change. */
    const ici = /Android/i.test(navigator.userAgent) ? 'Android' : /iPhone/i.test(navigator.userAgent) ? 'iPhone' : '';
    if (ici) forme.querySelector(`[value="${ici}"]`).checked = true;
    notes();   // la page des testeurs arrive avec le test déjà demandé (testeurs/index.html)

    return {
      remercier(adresse, testeur) { forme.hidden = true; merci.hidden = false; $('.merci-adresse').textContent = adresse; $('.merci-test').hidden = !testeur; },
      confirmer() {
        forme.hidden = true; merci.hidden = false;
        $('.merci-titre').textContent = 'C’est confirmé, merci.';
        $('.merci-dit').textContent = 'Vous êtes sur la liste. Si vous avez demandé le test, je vous écrirai si une place se libère. Et je vous écrirai à la sortie de Boustane.';
        $('.merci-suite').hidden = true;
        $('.partage h3').textContent = 'Vous connaissez quelqu’un à qui cela plairait\u00a0?';
      },
      recommencer() { merci.hidden = true; forme.hidden = false; },
      vouloirTester() { forme.elements.BT_TEST.checked = true; notes(); },
    };
  };

  /* Le second formulaire est une copie du premier : un seul texte, un seul réglage. La page des testeurs n'en a qu'un, sans film ni bouton « tester ». */
  const haut = document.getElementById('inscription');
  const bas = document.getElementById('inscription-bas');
  if (bas) {
    bas.replaceChildren(...[...haut.children].map((e) => e.cloneNode(true)));
    for (const e of bas.querySelectorAll('[id]')) e.id += '-bas';
    for (const a of ['for', 'aria-describedby']) for (const e of bas.querySelectorAll(`[${a}]`)) e.setAttribute(a, e.getAttribute(a).split(' ').map((x) => `${x}-bas`).join(' '));
    bas.querySelector('.formulaire h2').remove(); bas.querySelector('.fruits').remove(); bas.querySelector('.signe').remove();
    for (const e of bas.querySelectorAll('.merci-titre')) e.outerHTML = e.outerHTML.replace(/h2/g, 'h3');
  }

  const cartes = [haut, bas].filter(Boolean).map(monter);
  document.querySelector('[data-geste="tester"]')?.addEventListener('click', () => { cartes[0].vouloirTester(); });
  for (const lien of document.querySelectorAll('a[href="#inscription"]')) lien.addEventListener('click', (e) => {
    e.preventDefault(); haut.scrollIntoView({ block: 'start' }); document.getElementById('courriel').focus({ preventScroll: true });
  });

  /* Le film : rien ne se charge avant le toucher, il part avec le son, et à la fin l'affiche revient avec « M'inscrire » (un lien vers le
     formulaire, pris par la ligne au-dessus). Sans script, les commandes du navigateur suffisent. */
  const cadre = document.querySelector('.film');
  if (cadre) {
    const film = cadre.querySelector('video');
    const lire = cadre.querySelector('.film-lire');
    const fin = cadre.querySelector('.film-fin');
    const jouer = () => { lire.hidden = true; fin.hidden = true; film.controls = true; film.focus({ preventScroll: true }); film.play().catch(() => {}); };
    film.controls = false; lire.hidden = false;
    lire.addEventListener('click', jouer);
    fin.querySelector('button').addEventListener('click', jouer);
    film.addEventListener('ended', () => {
      const ici = cadre.contains(document.activeElement);   // quelqu'un qui écrit son adresse n'est pas dérangé
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); else if (film.webkitDisplayingFullscreen) film.webkitExitFullscreen();
      film.controls = false; film.load(); fin.hidden = false;
      if (ici) fin.querySelector('a').focus({ preventScroll: true });
    });
  }

  /* Safari sur iPhone ne montre le bouton enfoncé (:active) que si la page écoute le doigt. */
  document.addEventListener('touchstart', () => {}, { passive: true });

  /* Le retour du lien de confirmation : https://fervia.be/boustane/?confirme=1 */
  if (new URLSearchParams(location.search).has('confirme')) {
    for (const c of cartes) c.confirmer();
    history.replaceState(null, '', location.pathname);
  }
})();
