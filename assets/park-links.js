(() => {
  'use strict';
  const types = ['invite','device'];
  const ticketCode = /^[a-f0-9]{64}$/i;
  const resultCode = /^1\.[0-3]{16}$/;
  let current = {};
  function read(href) {
    const u = new URL(href);
    const h = u.hash.slice(1);
    const fragment = /^(invite|device|own)=/.test(h) ? new URLSearchParams(h) : null;
    let touched = Boolean(fragment);
    const result = {invite:'',device:'',own:'',cleanURL:''};
    for (const type of types) {
      const value = fragment?.get(type) || u.searchParams.get(type) || '';
      result[type] = ticketCode.test(value) ? value : '';
      if (u.searchParams.has(type)) { u.searchParams.delete(type); touched = true; }
    }
    const own = fragment?.get('own') || '';
    if (resultCode.test(own)) result.own = own;
    if (fragment) u.hash = 'home';
    if (touched) result.cleanURL = u.href;
    return result;
  }
  function link(base, type, code, own) {
    const u = new URL('index.html',base);
    const p = new URLSearchParams();
    if (types.includes(type) && ticketCode.test(code)) p.set(type,code);
    if (resultCode.test(own)) p.set('own',own);
    u.hash = p.toString();
    return u.href;
  }
  function consume(href) {
    current = read(href);
    if (current.cleanURL) {
      try { window.history.replaceState(null,'',current.cleanURL); } catch {}
    }
    return {invite:current.invite,own:current.own};
  }
  window.ParkLinks = Object.freeze({read,link,consume,
    device:() => current.device || '', clearDevice:() => {current.device='';}});
})();
