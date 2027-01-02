(() => {
  'use strict';
  const site = ''; // Set only after the dashboard owner confirms the account.
  if (!site || location.hostname !== 'czeuw.github.io' || navigator.globalPrivacyControl || navigator.doNotTrack === '1') return;
  const page = location.pathname.replace(/index\.html$/, '');
  const source = page.split('/').filter(Boolean).join('-') || 'en-home';
  const track = action => {
    const name = action + ':' + source;
    window.goatcounter?.count?.({path: name, title: name, event: true});
  };
  document.querySelectorAll('a[href]').forEach(link => {
    const url = new URL(link.href);
    const network = url.hostname.endsWith('.linkedin.com') ? 'linkedin' :
      url.hostname === 'github.com' ? 'github' : '';
    if (!network) return;
    const position = link.closest('footer') ? 'footer' : link.closest('details') ? 'privacy' :
      link.closest('#contact') ? 'contact' : 'intro';
    link.addEventListener('click', () => track(network + '-' + position));
  });
  document.getElementById('write')?.addEventListener('click', e => {
    if (e.currentTarget.getAttribute('aria-expanded') === 'true') track('contact-open');
  });
  document.getElementById('message-form')?.addEventListener('submit', () => track('contact-submit-attempt'));
  const script = document.createElement('script');
  script.dataset.goatcounter = 'https://' + site + '.goatcounter.com/count';
  script.src = 'https://gc.zgo.at/count.js';
  script.async = true;
  document.head.appendChild(script);
})();