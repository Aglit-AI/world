// Sample the player's current locality only. Map pins, labels for nearby shops
// and the travel banner are deliberately outside this path.
import {t} from '../i18n.js';

export function arrivalChat(game, line) {
  const seen = new Map();
  let guide, loading, candidate, active, next = 0, quietUntil = 0;
  // The game loop stops in hidden tabs. Drop pending work immediately too.
  document.addEventListener('visibilitychange', clear);
  function playing() {
    const real = game.sys.real;
    if (game.mode !== 'play' || game.sys.enteringWorld || game.menu ||
        game.uiHold || real?.capturePreview || document.hidden) return null;
    return game.sys.space || (real?.returnPoint ? real : null);
  }
  function sample(real) {
    const district = real.musicDistrict();
    const city = district?.city || real.city;
    if (!city) return;
    return guide.arrivalArea(city, district?.name, real.surveyPoint());
  }
  function clear() {
    candidate?.request?.abort();
    candidate = null;
  }
  function remember(id, until) {
    seen.delete(id);
    seen.set(id, until);
    if (seen.size > 96) seen.delete(seen.keys().next().value);
  }
  async function welcome(real, visit) {
    const request = visit.request = new AbortController();
    const timer = setTimeout(() => request.abort(), 6000);
    try {
      const result = await guide.arrivalFact(visit.area, request.signal);
      if (request.signal.aborted || visit !== candidate || playing() !== real ||
          real.musicTravel !== visit.trip || sample(real)?.id !== visit.area.id) return;
      const now = performance.now();
      const {city, id} = visit.area;
      active = id;
      const key = result?.district ? id : city;
      if (seen.get(key) > now) return;
      const place = result?.district || city;
      const greeting = t('chat.welcome', 'Welcome to {place}!', {place});
      line('Lucas · ' + greeting + (result?.fact ? ' ' + result.fact : ''));
      remember(city, Infinity); // Missing tiles should never add a city greeting.
      if (key !== city) remember(id, now + 300000);
      quietUntil = now + 12000;
    } catch {
      // Optional guide data can be unavailable offline. Avoid a request loop.
      if (visit === candidate) next = performance.now() + 30000;
    } finally {
      clearTimeout(timer);
      if (visit === candidate) visit.request = null;
    }
  }
  return function update() {
    const real = playing();
    if (!real) { clear(); return; }
    const now = performance.now();
    if (now < next) return;
    next = now + 500;
    const space = real === game.sys.space;
    if (!space && !guide) {
      if (!loading && real.city) {
        loading = import('../berkeley/placeGuide.js').then(module => { guide = module; })
          .catch(() => { loading = null; next = performance.now() + 30000; });
      }
      return;
    }
    const area = space ? real.arrival?.() : sample(real);
    if (!area) { clear(); return; }
    const trip = real.musicTravel;
    if (candidate?.area.id !== area.id || candidate.trip !== trip || candidate.real !== real ||
        now - candidate.last > 2000) {
      clear();
      candidate = {area, trip, real, since:now};
    }
    candidate.last = now;
    if (candidate.request || now - candidate.since < (space ? 3000 : area.district ? 4000 : 10000)) return;
    if (active === area.id || seen.get(area.id) > now) {
      if (area.district) active = area.id;
      return;
    }
    if (now < quietUntil) return;
    if (space) {
      line('Lucas · ' + area.greeting());
      active = area.id;
      remember(active, now + 300000);
      quietUntil = now + 12000;
    } else void welcome(real, candidate);
  };
}
