// The manual-mode HUD: the hour and the weather, the next station, the speed, photo mode and sound.
// It only reads the ride (through `read`) and sends intents back; it owns no game state of its own.
// Director mode hides it through body.director, and ?hud=0 never builds it, so recordings stay clean.

const PLATFORM_HALF = 46;  // metres from a station's middle to either end of its platform
const SHORTEST_LEG = 1000; // the approach line never starts more than part full, even after a jump close to a station

/** Format continuous 24-hour game clock (`hour` in 0..24) as HH:MM. */
export function clockAt(hour) {
  const totalMin = Math.floor((((hour % 24) + 24) % 24) * 60) % 1440;
  return `${String(Math.floor(totalMin / 60)).padStart(2, '0')}:${String(totalMin % 60).padStart(2, '0')}`;
}

/** Natural phase label across the full 24-hour cycle. */
export function phaseAt(hour) {
  const h = ((hour % 24) + 24) % 24;
  if (h < 3.5) return 'Midnight';
  if (h < 5.0) return 'Pre-dawn';
  if (h < 6.0) return 'Dawn';
  if (h < 7.2) return 'Sunrise';
  if (h < 11.2) return 'Morning';
  if (h < 14.5) return 'Midday';
  if (h < 17.4) return 'Afternoon';
  if (h < 19.0) return 'Golden hour';
  if (h < 19.8) return 'Sunset';
  if (h < 20.5) return 'Dusk';
  if (h < 21.4) return 'Blue hour';
  return 'Night';
}

/**
 * Describes only what the sky and the haze are really showing; there is no weather simulation behind it.
 * The high cloud stays up all evening, and stars are only named once the sun is down and they can be seen.
 */
export function weatherAt(stars, valley) {
  if (stars >= 0.45) return 'High thin cloud, stars out';
  if (stars >= 0.12) return 'High thin cloud, first stars';
  return valley > 0.35 ? 'Clear, haze in the valley' : 'Clear, high thin cloud';
}

export function distanceText(metres) {
  if (metres <= PLATFORM_HALF + 4) return 'Passing now';   // from the engine reaching the platform until the board moves on
  if (metres < 995) return `${Math.round(metres / 10) * 10} m`;
  return `${(metres / 1000).toFixed(1)} km`;
}

/**
 * The first station the train has not yet left: it stays on the board until the last coach has cleared the
 * platform. `trainLength` is in metres; distances are measured from the front of the engine.
 */
export function createStationFinder({ layout, terrain, track }, trainLength = 124) {
  const leftBehind = trainLength + PLATFORM_HALF;
  let current = null;
  let before = NaN;
  return function nextStation(sFront) {
    // Look again once the station is behind us, and whenever a camera move has carried the train somewhere else.
    if (!current || current.s - sFront < -leftBehind || !(Math.abs(sFront - before) < 150)) {
      // The search starts behind the engine, so a station stays on the board while the train runs through it.
      let seg = layout.nextOfType('town', track.zOfS(sFront) - leftBehind - 700);
      for (;;) {
        const plan = terrain.features(seg).plan;
        const s = track.sOfZ(plan.station.zc);
        if (s - sFront >= -leftBehind) {
          current = { name: plan.name, s, leg: Math.max(SHORTEST_LEG, s - sFront) };
          break;
        }
        seg = layout.nextOfType('town', seg.zc + 1);
      }
    }
    before = sFront;
    const distance = current.s - sFront;
    return { name: current.name, distance, progress: Math.min(1, Math.max(0, 1 - distance / current.leg)) };
  };
}

const ICONS = {
  pause: '<rect x="6.5" y="5" width="3.8" height="14" rx="1"/><rect x="13.7" y="5" width="3.8" height="14" rx="1"/>',
  play: '<polygon points="7.5,5 18.5,12 7.5,19"/>',
  garage: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l2.6-2.6a5.5 5.5 0 0 1-7.4 7.4L7.2 19.8a1.9 1.9 0 0 1-2.7-2.7l5.7-5.7a5.5 5.5 0 0 1 7.4-7.4z"/>',
  journal: '<path d="M5 4.5h11.5a2 2 0 0 1 2 2V20H7a2 2 0 0 1-2-2V4.5z"/><line x1="8.5" y1="8.5" x2="15" y2="8.5"/><line x1="8.5" y1="12" x2="15" y2="12"/><line x1="8.5" y1="15.5" x2="12.5" y2="15.5"/>',
  map: '<polygon points="3.5,6.2 9.2,4.2 14.8,6.8 20.5,4.8 20.5,17.8 14.8,19.8 9.2,17.2 3.5,19.2"/><line x1="9.2" y1="4.2" x2="9.2" y2="17.2"/><line x1="14.8" y1="6.8" x2="14.8" y2="19.8"/>',
  photo: '<path d="M3.5 8.5h3.2l1.6-2.4h7.4l1.6 2.4h3.2v10h-17z"/><circle cx="12" cy="13.2" r="3.4"/>',
  on: '<path d="M4 9.5h3.2L12 5.6v12.8l-4.8-3.9H4z"/><path d="M15.2 9.2a4 4 0 0 1 0 5.6"/><path d="M17.6 6.8a7.4 7.4 0 0 1 0 10.4"/>',
  off: '<path d="M4 9.5h3.2L12 5.6v12.8l-4.8-3.9H4z"/><path d="M15.4 9.6l4.8 4.8"/><path d="M20.2 9.6l-4.8 4.8"/>',
};
const icon = (name) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[name]}</svg>`;

const MARKUP = `
  <section class="gl-sky" aria-label="Time and weather">
    <div class="gl-time"></div>
    <div class="gl-rule-v"></div>
    <div><div class="gl-caps gl-phase"></div><div class="gl-weather"></div></div>
  </section>
  <section class="gl-station" aria-label="Location">
    <div class="gl-caps gl-loc-kicker">Next town</div>
    <div class="gl-name"></div>
    <div class="gl-approach"><i></i><b></b></div>
    <div class="gl-distance"></div>
    <button type="button" class="gl-objective" hidden>
      <span class="gl-obj-kicker">CONTRACT</span>
      <strong class="gl-obj-title"></strong>
      <em class="gl-obj-sub"></em>
    </button>
  </section>
  <section class="gl-speed" aria-label="Vehicle speed">
    <div class="gl-terrain-row">
      <button type="button" class="gl-turbo" hidden aria-pressed="false" title="Twin-Turbo Overdrive Burst (B)">TURBO</button>
      <button type="button" class="gl-winch" aria-pressed="false" title="Toggle Front Winch (E)">WINCH</button>
      <button type="button" class="gl-lock" aria-pressed="false" title="Toggle Front/Rear Diff Lock (X)">DIFF</button>
      <button type="button" class="gl-led" data-mode="low" aria-pressed="false" title="Distance Light / High Beam (L / F)">LOW</button>
      <span class="gl-surface" data-surface="asphalt">Asphalt</span>
      <button type="button" class="gl-4l" aria-pressed="false" title="Toggle 4L Low-Range Crawl (G / Shift)">4H</button>
    </div>
    <div class="gl-reading"><span class="gl-gear">P</span><span class="gl-kmh"></span><span class="gl-caps">km/h</span></div>
    <div class="gl-gauge"><i></i></div>
  </section>
  <nav class="gl-buttons">
    <button type="button" class="gl-pause" aria-label="Pause" data-tip="Pause · Space / P">${icon('pause')}</button>
    <button type="button" class="gl-garage-toggle" aria-label="Expedition Garage" data-tip="Garage & Paint · U">${icon('garage')}</button>
    <button type="button" class="gl-journal-toggle" aria-label="Expedition Journal" data-tip="Contracts & Journal · J">${icon('journal')}</button>
    <button type="button" class="gl-map-toggle" aria-label="Valley map" data-tip="Valley map · M">${icon('map')}</button>
    <button type="button" class="gl-photo" aria-label="Photo mode" data-tip="Photo & Postcard · H">${icon('photo')}</button>
    <button type="button" class="gl-sound"></button>
  </nav>`;

export function createHud({ enabled, world, read, currentShot, onCab, onLowRange, onDiffLock, onWinch, onTurbo, onLightbar, onWeather, onTime, onGarage, onJournal, onMap, onPhotoFov, onSavePostcard, topSpeed, kmhPerMps = 3.6, trainLength, sound, onGesture, onPause, isPaused }) {
  if (!enabled) return { update() {}, show() {}, setPhoto() {}, togglePhoto() {}, syncPaused() {}, get photo() { return false; } };

  // Clickable camera toggle chip above the buttons: cycles Rear 45° -> Rear Top -> First-Person Driver's Seat.
  const cabKey = document.createElement('button');
  cabKey.type = 'button';
  cabKey.id = 'gl-cabkey';
  cabKey.innerHTML = '<kbd>C</kbd><span></span>';
  document.body.appendChild(cabKey);
  const cabWords = cabKey.querySelector('span');
  let shotShown = null;
  const NEXT_LABEL = {
    rearTop: 'rear 45° view',
    chase: 'first-person view',
    cab: 'rear top view',
  };
  function syncCabKey() {
    const shot = currentShot?.() ?? 'rearTop';
    if (shot === shotShown) return;
    shotShown = shot;
    const next = NEXT_LABEL[shot] ?? 'rear top view';
    cabWords.textContent = next;
    cabKey.setAttribute('aria-label', `Switch to ${next}`);
  }
  syncCabKey();

  const root = document.createElement('div');
  root.id = 'gl-hud';
  root.innerHTML = MARKUP;
  document.body.appendChild(root);
  const toast = document.createElement('div');
  toast.id = 'gl-toast';
  toast.textContent = matchMedia('(pointer: coarse)').matches
    ? 'Photo mode  ·  tap to bring the controls back' : 'Photo mode  ·  click, H or Esc brings the controls back';
  document.body.appendChild(toast);

  const pauseBanner = document.createElement('div');
  pauseBanner.id = 'gl-pause-banner';
  pauseBanner.setAttribute('role', 'dialog');
  pauseBanner.setAttribute('aria-label', 'Paused');
  pauseBanner.innerHTML = `
    <div class="gl-pause-title">Paused</div>
    <div class="gl-pause-ornament" aria-hidden="true"><i></i></div>
    <button type="button" class="gl-resume">Resume</button>
    <div class="gl-pause-hint">Press Space or P to continue · drag to look around</div>`;
  document.body.appendChild(pauseBanner);

  // Enhanced Photo Mode Studio Toolbar (focal length FOV slider, time/weather quick buttons, 1-click Postcard PNG export)
  const photoBar = document.createElement('div');
  photoBar.id = 'gl-photo-bar';
  photoBar.innerHTML = `
    <label class="gl-pb-fov"><span>Lens</span><input type="range" min="22" max="62" value="40" step="1" /><b class="gl-pb-mm">45mm</b></label>
    <button type="button" class="gl-pb-btn gl-pb-time">Time · N</button>
    <button type="button" class="gl-pb-btn gl-pb-weather">Weather · T</button>
    <button type="button" class="gl-pb-btn primary gl-pb-save">Save Postcard</button>
    <button type="button" class="gl-pb-btn gl-pb-exit">Exit · H</button>`;
  document.body.appendChild(photoBar);
  photoBar.addEventListener('pointerdown', (e) => e.stopPropagation());
  const fovSlider = photoBar.querySelector('input');
  const fovLabel = photoBar.querySelector('.gl-pb-mm');
  fovSlider.addEventListener('input', () => {
    const fov = Number(fovSlider.value);
    const mm = Math.round(1800 / fov);
    fovLabel.textContent = `${mm}mm`;
    onPhotoFov?.(fov);
  });
  photoBar.querySelector('.gl-pb-time').addEventListener('click', () => { onGesture(); onTime?.(); });
  photoBar.querySelector('.gl-pb-weather').addEventListener('click', () => { onGesture(); onWeather?.(); });
  photoBar.querySelector('.gl-pb-save').addEventListener('click', () => { onGesture(); onSavePostcard?.(); });
  photoBar.querySelector('.gl-pb-exit').addEventListener('click', () => setPhoto(false));

  const $ = (selector) => root.querySelector(selector);
  const el = {
    time: $('.gl-time'), phase: $('.gl-phase'), weather: $('.gl-weather'),
    locKicker: $('.gl-loc-kicker'), name: $('.gl-name'), distance: $('.gl-distance'),
    approach: $('.gl-approach'), gear: $('.gl-gear'), kmh: $('.gl-kmh'), gauge: $('.gl-gauge'),
    surface: $('.gl-surface'), low4: $('.gl-4l'), lock: $('.gl-lock'), winch: $('.gl-winch'), turbo: $('.gl-turbo'), led: $('.gl-led'),
    garageToggle: $('.gl-garage-toggle'), journalToggle: $('.gl-journal-toggle'), mapToggle: $('.gl-map-toggle'),
    objective: $('.gl-objective'), objKicker: $('.gl-obj-kicker'), objTitle: $('.gl-obj-title'), objSub: $('.gl-obj-sub'),
    pause: $('.gl-pause'), resume: pauseBanner.querySelector('.gl-resume'),
    photo: $('.gl-photo'), sound: $('.gl-sound'), sky: $('.gl-sky'),
  };
  const nextStation = createStationFinder(world, trainLength);
  const shown = new Map();
  /** Touch the page only when a value really changes. */
  const put = (key, value, apply) => {
    if (shown.get(key) === value) return;
    shown.set(key, value);
    apply(value);
  };
  const text = (key, value) => put(key, value, (v) => { el[key].textContent = v; });

  let last = -Infinity;
  let photo = false;
  let toastTimer = 0, idleTimer = 0, dawnTimer = 0;
  let nightSince = null, lastT = null;

  function syncSound() {
    const state = sound.state();   // 'on' | 'off' | 'waiting' (no click yet) | 'none'
    put('soundState', state, () => {
      const tip = { on: 'Sound on · V', off: 'Sound off · V', waiting: 'Turn sound on · V', none: 'Sound is not available' }[state];
      el.sound.innerHTML = icon(state === 'on' ? 'on' : 'off');
      el.sound.dataset.tip = tip;
      el.sound.setAttribute('aria-label', tip.split(' · ')[0]);
      el.sound.setAttribute('aria-pressed', String(state === 'on'));
      el.sound.disabled = state === 'none';
    });
  }

  function refresh() {
    const ride = read();
    const hour = ride.hour ?? 18.25;
    text('time', clockAt(hour));
    text('phase', phaseAt(hour));
    const baseWeather = weatherAt(ride.stars, ride.valley);
    text('weather', ride.weatherText ? ride.weatherText(baseWeather) : baseWeather);
    const reg = ride.region;
    if (reg && reg.inWilderness) {
      text('locKicker', reg.biomeLabel);
      text('name', reg.name);
      const dHwy = Math.abs((ride.x ?? 0) - world.track.X(ride.z ?? 0));
      text('distance', `${distanceText(dHwy)} from highway`);
      put('progress', '1.000', (v) => el.approach.style.setProperty('--at', v));
    } else {
      text('locKicker', 'Next town');
      const station = nextStation(ride.sFront);
      text('name', station.name);
      text('distance', distanceText(station.distance));
      put('progress', station.progress.toFixed(3), (v) => el.approach.style.setProperty('--at', v));
    }
    const absSpeed = Math.abs(ride.speed);
    const kmh = Math.round(absSpeed * kmhPerMps);
    const gear = ride.gear || (absSpeed < 0.08 ? 'P' : ride.speed < 0 ? 'R' : 'D1');
    const gearKind = gear.startsWith('L') ? 'L' : gear.startsWith('D') ? 'D' : gear;
    text('gear', gear);
    el.gear.dataset.gear = gearKind;
    text('kmh', String(kmh));
    put('gauge', (absSpeed / topSpeed).toFixed(3), (v) => el.gauge.style.setProperty('--at', v));
    if (ride.surface) {
      const gPct = Math.round((ride.grade ?? 0) * 100);
      const surfText = Math.abs(gPct) >= 8 ? `${ride.surface.label} · ${gPct > 0 ? '+' : ''}${gPct}%` : ride.surface.label;
      put('surfLabel', surfText, (v) => { el.surface.textContent = v; });
      put('surfId', ride.surface.id, (v) => { el.surface.dataset.surface = v; });
    }
    const is4L = !!ride.lowRange;
    put('low4', is4L, (on) => {
      el.low4.textContent = on ? '4L CRAWL' : '4H';
      el.low4.setAttribute('aria-pressed', String(on));
    });
    const isLocked = !!ride.diffLock;
    put('diffLock', isLocked, (on) => {
      el.lock.textContent = on ? 'LOCK ON' : 'DIFF';
      el.lock.setAttribute('aria-pressed', String(on));
    });
    const isWinch = !!ride.winchActive;
    put('winch', isWinch, (on) => {
      el.winch.textContent = on ? 'WINCH ON' : 'WINCH';
      el.winch.setAttribute('aria-pressed', String(on));
    });
    const hasTurbo = !!ride.hasTurbo;
    el.turbo.hidden = !hasTurbo;
    if (hasTurbo) {
      const turboOn = (ride.turboActive ?? 0) > 0.02;
      const pct = Math.round((ride.turboCharge ?? 1) * 100);
      const tTxt = turboOn ? 'BOOST!' : pct >= 99 ? 'TURBO · B' : `TURBO ${pct}%`;
      put('turboTxt', tTxt, (v) => { el.turbo.textContent = v; });
      put('turboOn', turboOn, (on) => { el.turbo.setAttribute('aria-pressed', String(on)); });
    }
    const obj = ride.objective;
    if (obj) {
      el.objective.hidden = false;
      put('objKicker', 'ACTIVE CONTRACT', (v) => { el.objKicker.textContent = v; });
      put('objTitle', obj.title, (v) => { el.objTitle.textContent = v; });
      put('objSub', obj.sub, (v) => { el.objSub.textContent = v; });
    } else {
      el.objective.hidden = true;
    }
    const lMode = ride.lightMode ?? 'low';
    put('lightMode', lMode, (m) => {
      el.led.dataset.mode = m;
      el.led.textContent = m === 'led' ? 'HIGH + LED' : m === 'high' ? 'HIGH BEAM' : 'LOW';
      el.led.setAttribute('aria-pressed', String(m !== 'low'));
    });
    put('upReady', !!ride.upgradeReady, (ready) => { el.garageToggle.classList.toggle('gl-ready', ready); });
    syncSound();
  }

  function wake() {
    document.body.classList.remove('gl-idle');
    clearTimeout(idleTimer);
    if (photo) idleTimer = setTimeout(() => document.body.classList.add('gl-idle'), 1600);
  }

  function setPhoto(on) {
    if (photo === on) return;
    photo = on;
    document.body.classList.toggle('photo', on);
    photoBar.classList.toggle('open', on);
    if (!on) {
      fovSlider.value = '40';
      fovLabel.textContent = '45mm';
      onPhotoFov?.(null);
    }
    clearTimeout(toastTimer);
    toast.classList.toggle('show', on);
    if (on) toastTimer = setTimeout(() => toast.classList.remove('show'), 2400);
    else last = -Infinity;
    wake();
  }
  addEventListener('pointermove', () => { if (photo) wake(); });

  function syncPaused(paused = isPaused?.() ?? false) {
    document.body.classList.toggle('paused', paused);
    el.pause.innerHTML = icon(paused ? 'play' : 'pause');
    el.pause.dataset.tip = paused ? 'Resume · Space / P' : 'Pause · Space / P';
    el.pause.setAttribute('aria-label', paused ? 'Resume' : 'Pause');
    el.pause.setAttribute('aria-pressed', String(paused));
  }
  syncPaused(false);

  // A button press is not a drag on the scene, and a focused button must not swallow the ride's keys.
  const press = (button, act) => {
    button.addEventListener('pointerdown', (e) => e.stopPropagation());
    button.addEventListener('click', (e) => {
      act();
      if (e.detail > 0) button.blur();
    });
  };
  el.time.title = 'Click or press N to advance time of day (24h cycle)';
  el.time.style.pointerEvents = 'auto';
  el.time.style.cursor = 'pointer';
  el.phase.title = 'Click or press N to advance time of day (24h cycle)';
  el.phase.style.pointerEvents = 'auto';
  el.phase.style.cursor = 'pointer';
  press(el.time, () => { onGesture(); onTime?.(); refresh(); });
  press(el.phase, () => { onGesture(); onTime?.(); refresh(); });
  el.weather.title = 'Click or press T to cycle weather (Auto / Rain / Storm / Clear)';
  el.weather.style.pointerEvents = 'auto';
  el.weather.style.cursor = 'pointer';
  press(el.weather, () => { onGesture(); onWeather?.(); refresh(); });
  press(cabKey, () => { onGesture(); onCab?.(); syncCabKey(); });
  press(el.low4, () => { onGesture(); onLowRange?.(); refresh(); });
  press(el.lock, () => { onGesture(); onDiffLock?.(); refresh(); });
  press(el.winch, () => { onGesture(); onWinch?.(); refresh(); });
  press(el.turbo, () => { onGesture(); onTurbo?.(); refresh(); });
  press(el.led, () => { onGesture(); onLightbar?.(); refresh(); });
  press(el.garageToggle, () => { onGesture(); onGarage?.(); });
  press(el.journalToggle, () => { onGesture(); onJournal?.(); });
  press(el.objective, () => { onGesture(); onJournal?.(); });
  press(el.mapToggle, () => { onGesture(); onMap?.(); });
  press(el.pause, () => { onPause?.(); });
  press(el.resume, () => { onGesture(); onPause?.(); });
  press(el.photo, () => { onGesture(); setPhoto(true); });
  press(el.sound, () => { sound.toggle(); syncSound(); });

  return {
    update(now) {
      syncCabKey();   // every frame, so that it answers the key at once
      // Nothing is on screen in director or photo mode, so nothing is worked out.
      if (photo || now - last < 100 || document.body.classList.contains('director')) return;
      last = now;
      refresh(now);
    },
    /** Fades in after the opening frame has had a moment to itself. */
    show(delay = 2200) {
      refresh();
      setTimeout(() => root.classList.add('show'), delay);
    },
    syncPaused,
    setPhoto,
    togglePhoto() { setPhoto(!photo); },
    get photo() { return photo; },
  };
}
