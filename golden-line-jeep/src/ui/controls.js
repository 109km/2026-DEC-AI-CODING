// Keyboard, mouse, touch, and the short on-screen label. Director mode and ?hud=0 show nothing at all.
const HINT = 'WASD drive · B turbo · E winch · X diff lock · K horn · G 4L · L lights · U garage · J journal · M map · T weather · N time · H photo';
const SHOT_KEYS = { Digit1: 'rearTop', Digit2: 'chase', Digit3: 'cab', Digit4: 'interior', Digit5: 'trackside' };
const SHOT_NAMES = {
  rearTop: '1  Rear top view',
  chase: '2  Rear 45° view',
  cab: '3  First-person · Driver\'s seat',
  interior: '4  Passenger seat',
  trackside: '5  Roadside',
};
const DRIVE_KEYS = new Set(['KeyW', 'KeyS', 'KeyA', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']);
const CLICK_SLOP = 6;   // pixels a press may wander and still count as a click or a tap

export function createControls({ element, hud, onGesture, onSelect, onCab, onResetRoad, onLowRange, onDiffLock, onWinch, onTurbo, onHorn, onLightbar, onWeather, onTime, onGarage, isGarageOpen, onCloseGarage, onJournal, isJournalOpen, onCloseJournal, onMap, isMapOpen, onCloseMap, onDirector, onMute, onPause, isPaused, onLook, onZoom, onDragChange, isDirector, isPhoto, onPhoto, onLeavePhoto }) {
  const held = new Set();
  let dragging = false;
  let dragged = 0;
  let pressedAt = null;
  let lastPointer = null;
  let activePointerId = null;
  let hintTimer = 0;

  const root = document.createElement('div');
  root.id = 'hud';
  root.innerHTML = '<div class="label"></div><div class="hint"></div>';
  if (hud) document.body.appendChild(root);
  const label = root.querySelector('.label');
  const hint = root.querySelector('.hint');
  hint.textContent = HINT;

  /** A camera's name for a moment; the list of keys only when asked for (and once when the ride starts). */
  function reveal(text, seconds = 3, keys = false) {
    if (!hud || isDirector() || isPhoto?.()) return;
    label.textContent = text;
    root.classList.toggle('keys', keys);
    root.classList.add('show');
    clearTimeout(hintTimer);
    hintTimer = setTimeout(() => root.classList.remove('show'), seconds * 1000);
  }

  function syncDirector() {
    const on = isDirector();
    document.body.classList.toggle('director', on);
    if (on) {
      root.classList.remove('show');
      if (document.pointerLockElement) document.exitPointerLock();
    }
  }

  addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
    if (e.code === 'KeyU') {
      if (e.repeat) return;
      e.preventDefault();
      onGesture();
      onLeavePhoto?.();
      if (isMapOpen?.()) onCloseMap?.();
      if (isJournalOpen?.()) onCloseJournal?.();
      onGarage?.();
      return;
    }
    if (e.code === 'KeyJ') {
      if (e.repeat) return;
      e.preventDefault();
      onGesture();
      onLeavePhoto?.();
      if (isMapOpen?.()) onCloseMap?.();
      if (isGarageOpen?.()) onCloseGarage?.();
      onJournal?.();
      return;
    }
    if (e.code === 'KeyM') {
      if (e.repeat) return;
      e.preventDefault();
      onGesture();
      onLeavePhoto?.();
      if (isGarageOpen?.()) onCloseGarage?.();
      if (isJournalOpen?.()) onCloseJournal?.();
      onMap?.();
      return;
    }
    if (e.code === 'Escape') {
      if (isGarageOpen?.()) { onCloseGarage?.(); return; }
      if (isJournalOpen?.()) { onCloseJournal?.(); return; }
      if (isMapOpen?.()) { onCloseMap?.(); return; }
      onLeavePhoto?.();
      return;
    }
    // Ignore driving / shortcut keys while Garage, Journal, or Full Valley Map overlay is open
    if (isMapOpen?.() || isGarageOpen?.() || isJournalOpen?.()) return;
    if (e.code === 'Space' || e.code === 'KeyP') {
      e.preventDefault();
      if (e.repeat) return;
      const paused = onPause?.();
      if (!paused) onGesture();
      reveal(paused ? 'Paused' : 'Resumed', 2);
      return;
    }
    if (e.code === 'KeyE') {
      if (e.repeat) return;
      onGesture();
      onWinch?.();
      return;
    }
    if (e.code === 'KeyB') {
      if (e.repeat) return;
      onGesture();
      onTurbo?.();
      return;
    }
    if (e.code === 'KeyX') {
      if (e.repeat) return;
      onGesture();
      const on = onDiffLock?.();
      reveal(on ? 'Diff Lock Engaged · Maximum Traction' : 'Diff Lock Open', 2.2);
      return;
    }
    if (e.code === 'KeyK') {
      if (e.repeat) return;
      onGesture();
      onHorn?.();
      return;
    }
    if (e.code === 'KeyG' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
      if (e.repeat) return;
      onGesture();
      const on = onLowRange?.();
      reveal(on ? '4L Low-Range Crawl · High Torque' : '4H Standard Drive', 2.4);
      return;
    }
    if (e.code === 'KeyL' || e.code === 'KeyF') {
      if (e.repeat) return;
      onGesture();
      const label = onLightbar?.();
      if (label) reveal(label, 2.4);
      return;
    }
    if (e.code === 'KeyT') {
      if (e.repeat) return;
      onGesture();
      const label = onWeather?.();
      if (label) reveal(label, 2.6);
      return;
    }
    if (e.code === 'KeyN') {
      if (e.repeat) return;
      onGesture();
      const label = onTime?.();
      if (label) reveal(label, 2.6);
      return;
    }
    if (DRIVE_KEYS.has(e.code)) {
      if (e.code.startsWith('Arrow')) e.preventDefault();
      onGesture();
      held.add(e.code);
      return;
    }
    onGesture();
    if (e.repeat) return;
    // C cycles through Rear Top -> Rear 45° -> First-Person Driver's Seat.
    if (e.code === 'KeyC') { onLeavePhoto?.(); const id = onCab(); syncDirector(); reveal(SHOT_NAMES[id] ?? id); }
    else if (e.code === 'KeyR') { onResetRoad?.(); reveal('Returned to road', 2); }
    else if (e.code === 'F9') { onLeavePhoto?.(); onDirector(); syncDirector(); if (!isDirector()) reveal('Drive Mode'); }
    else if (e.code === 'KeyH') { if (!isDirector()) { root.classList.remove('show'); onPhoto?.(); } }
    else if (e.key === '?') reveal('Controls', 6, true);
    else if (e.code === 'KeyV') { const muted = onMute(); reveal(muted ? 'Sound off' : 'Sound on', 2); }
    else if (SHOT_KEYS[e.code]) { onSelect(SHOT_KEYS[e.code]); syncDirector(); reveal(SHOT_NAMES[SHOT_KEYS[e.code]]); }
  });
  function stopDrag() {
    if (!dragging) return;
    dragging = false;
    lastPointer = null;
    if (activePointerId !== null) {
      try { element.releasePointerCapture?.(activePointerId); } catch {}
      activePointerId = null;
    }
    document.body.classList.remove('gl-dragging');
    onDragChange?.(false);
  }

  addEventListener('keyup', (e) => held.delete(e.code));
  addEventListener('blur', () => { held.clear(); stopDrag(); });

  // WoW-style left-click-and-drag camera orbit (no involuntary pointer lock!)
  element.addEventListener('pointerdown', (e) => {
    onGesture();
    if (e.button !== 0) return;
    dragging = true;
    dragged = 0;
    pressedAt = { x: e.clientX, y: e.clientY };
    lastPointer = { x: e.clientX, y: e.clientY };
    activePointerId = e.pointerId;
    try { element.setPointerCapture?.(e.pointerId); } catch {}
    document.body.classList.add('gl-dragging');
    onDragChange?.(true);
  });
  addEventListener('pointerup', () => {
    if (dragging && dragged < CLICK_SLOP && !isDirector() && isPhoto?.()) {
      onLeavePhoto?.();
    }
    stopDrag();
  });
  addEventListener('pointercancel', stopDrag);
  addEventListener('pointermove', (e) => {
    if (!dragging) return;
    // Use clientX/clientY deltas as fallback when movementX/Y are 0 (e.g., synthetic mouse events or touch)
    const dx = e.movementX || (lastPointer ? e.clientX - lastPointer.x : 0);
    const dy = e.movementY || (lastPointer ? e.clientY - lastPointer.y : 0);
    lastPointer = { x: e.clientX, y: e.clientY };
    if (pressedAt) dragged = Math.max(dragged, Math.hypot(e.clientX - pressedAt.x, e.clientY - pressedAt.y));
    onLook(dx * 0.0052, dy * 0.0044);
  });
  element.addEventListener('wheel', (e) => {
    if (isDirector()) return;
    e.preventDefault();
    onZoom?.(e.deltaY * 0.0008);
  }, { passive: false });

  if (hud) setTimeout(() => reveal('Free-roam · WASD or Arrows to drive on & off-road', 8, true), 1400);

  return {
    /** -1..1 throttle from W/S or Up/Down arrows. */
    get throttle() {
      const fwd = held.has('KeyW') || held.has('ArrowUp') ? 1 : 0;
      const rev = held.has('KeyS') || held.has('ArrowDown') ? 1 : 0;
      return fwd - rev;
    },
    /** -1..1 steering from A/D or Left/Right arrows (+1 = left, -1 = right). */
    get steer() {
      const left = held.has('KeyA') || held.has('ArrowLeft') ? 1 : 0;
      const right = held.has('KeyD') || held.has('ArrowRight') ? 1 : 0;
      return left - right;
    },
    reveal,
    syncDirector,
  };
}
