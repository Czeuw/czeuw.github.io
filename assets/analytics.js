(() => {
  'use strict';
  if (location.hostname !== 'czeuw.github.io') return;
  const fr = document.documentElement.lang.startsWith('fr');
  const privacyURL = fr ? '/fr/confidentialite/' : '/privacy/';
  const key = 'portfolio-stats-v1';
  const privacySignal = navigator.globalPrivacyControl || navigator.doNotTrack === '1';
  let choice;
  try { choice = localStorage.getItem(key); } catch {}
  let enabled = false, started = false, counted = false;
  const settings = document.createElement('button');
  settings.type = 'button';
  settings.textContent = fr ? 'Gérer mes choix' : 'Privacy settings';
  settings.style.cssText = 'background:none;border:none;padding:0;color:inherit;font:inherit;cursor:pointer;text-decoration:underline';
  document.querySelector('.footer-links')?.append(settings);
  const panel = document.createElement('aside');
  panel.lang = fr ? 'fr' : 'en';
  panel.setAttribute('aria-label', settings.textContent);
  panel.style.cssText = 'position:fixed;bottom:14px;right:14px;z-index:1000;width:min(354px,calc(100% - 28px));max-height:80vh;overflow:auto;background:white;color:#142a27;border:1px solid #c8d8d0;border-radius:12px;padding:14px;box-shadow:0 3px 16px #102f2917;font:14px/1.5 system-ui';
  panel.innerHTML = (fr ? 'Avec votre accord, ce site établit des statistiques de fréquentation et d’utilisation.' : 'With your permission, this site collects statistics about visits and site usage.') +
    ' <a href="' + privacyURL + '" style="color:#12624e;text-decoration:underline;text-underline-offset:2px">' + (fr ? 'En savoir plus' : 'Learn more') + '</a><div style="display:flex;gap:8px;margin-top:10px"></div>';
  for (const allow of [false,true]) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = allow ? (fr ? 'Accepter' : 'Accept') : (fr ? 'Refuser' : 'Decline');
    b.style.cssText = 'flex:1;background:#f1f6f3;color:#104538;border:1px solid #c7d9d1;border-radius:7px;min-height:44px;font:inherit;cursor:pointer';
    b.onclick = () => {
      try { localStorage.setItem(key, allow ? 'yes' : 'no'); } catch {}
      panel.hidden = true;
      if (settings.getBoundingClientRect().top < innerHeight) settings.focus({preventScroll:true});
      activate(allow);
    };
    panel.querySelector('div').append(b);
  }
  document.body.append(panel);
  panel.hidden = location.pathname.startsWith(privacyURL) || !!choice || !!privacySignal;
  document.querySelector('#manage-stats')?.addEventListener('click', () => settings.click());
  settings.onclick = () => { panel.hidden = false; panel.querySelector('button').focus(); };
  window.addEventListener('storage', e => { if (e.key === key) activate(e.newValue === 'yes'); });
  const page = location.pathname.replace(/index\.html$/, '');
  const source = page.split('/').filter(Boolean).join('-') || 'en-home';
  const track = action => {
    const name = action + ':' + source;
    if (enabled) window.goatcounter?.count?.({path: name, title: name, event: true});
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
  function activate(allow) {
    enabled = allow;
    if (!enabled || started) return;
    started = true;
    window.goatcounter = {no_onload:true, referrer: value => {
      try { return new URL(value).origin; } catch { return ''; }
    }};
    const script = document.createElement('script');
    script.dataset.goatcounter = 'https://czeuw.goatcounter.com/count';
    script.src = 'https://gc.zgo.at/count.js';
    script.async = true;
    script.onload = () => {
      const gc = window.goatcounter;
      const get = gc.get_data;
      gc.get_data = vars => ({...get(vars), q:''});
      function visit() {
        if (enabled && !counted && document.visibilityState === 'visible') {
          counted = true;
          gc.count({path:page});
        }
      }
      document.addEventListener('visibilitychange', visit);
      visit();
    };
    document.head.append(script);
  }
  activate(choice === 'yes' && !privacySignal);
})();
