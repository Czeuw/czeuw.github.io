(() => {
  'use strict';
  if (location.hostname !== 'czeuw.github.io') return;
  const fr = document.documentElement.lang.startsWith('fr');
  const key = 'portfolio-stats-v1';
  const privacySignal = navigator.globalPrivacyControl || navigator.doNotTrack === '1';
  let choice;
  try { choice = localStorage.getItem(key); } catch {}
  let enabled = false, started = false, counted = false;
  const settings = document.createElement('button');
  settings.type = 'button';
  settings.textContent = fr ? 'Statistiques' : 'Analytics';
  settings.style.cssText = 'background:none;border:none;padding:0;color:inherit;font:inherit;cursor:pointer;text-decoration:underline';
  document.querySelector('.footer-links')?.append(settings);
  const panel = document.createElement('aside');
  panel.lang = fr ? 'fr' : 'en';
  panel.setAttribute('aria-label', settings.textContent);
  panel.style.cssText = 'position:fixed;bottom:14px;right:14px;z-index:1000;width:min(380px,calc(100% - 28px));max-height:80vh;overflow:auto;background:white;color:#142a27;border:1px solid #c8d8d0;border-radius:12px;padding:16px;box-shadow:0 6px 26px #102f2926;font:14px/1.5 system-ui';
  panel.innerHTML = (fr ? 'Autoriser GoatCounter à mesurer les visites et les clics sur ce site ? Vous pouvez modifier ce choix en bas de page.' : 'Allow GoatCounter to measure visits and clicks on this site? You can change this choice in the footer.') +
    ' <a href="https://www.goatcounter.com/help/privacy" target="_blank" rel="noopener noreferrer" style="text-decoration:underline">' + (fr ? 'Confidentialité' : 'Privacy') + '</a><div style="display:flex;gap:10px;margin-top:12px"></div>';
  for (const allow of [false,true]) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = allow ? (fr ? 'Accepter' : 'Accept') : (fr ? 'Refuser' : 'Decline');
    b.style.cssText = 'flex:1;background:#104538;color:white;border:0;border-radius:7px;min-height:44px;font:inherit;cursor:pointer';
    b.onclick = () => {
      try { localStorage.setItem(key, allow ? 'yes' : 'no'); } catch {}
      panel.hidden = true;
      if (settings.getBoundingClientRect().top < innerHeight) settings.focus({preventScroll:true});
      activate(allow);
    };
    panel.querySelector('div').append(b);
  }
  document.body.append(panel);
  panel.hidden = !!choice || !!privacySignal;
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
