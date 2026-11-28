const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export function createMotionShake({ onShake, onTilt, onStatus } = {}) {
  const supported = typeof window.DeviceMotionEvent !== 'undefined';
  let enabled = false;
  let permission = 'unknown';
  let lastSample = null;
  let frameId = null;
  let lastShakeAt = 0;
  let gravity = { x: 0, y: 0, z: 0 };
  let shakeEnergy = 0;
  let lastX = 0;
  let reversals = 0;
  let reversalWindowStart = 0;

  function emitStatus(status = '') {
    onStatus?.({
      supported,
      permission,
      enabled,
      status,
    });
  }

  async function requestPermission() {
    if (!supported) {
      permission = 'unsupported';
      return false;
    }
    try {
      if (typeof window.DeviceMotionEvent.requestPermission === 'function') {
        permission = await window.DeviceMotionEvent.requestPermission();
      } else {
        permission = 'granted';
      }
      return permission === 'granted';
    } catch {
      permission = 'denied';
      return false;
    }
  }

  function processSample() {
    frameId = null;
    if (!enabled || !lastSample || document.hidden) return;

    const sample = lastSample;
    const smoothing = 0.82;
    gravity.x = gravity.x * smoothing + sample.ax * (1 - smoothing);
    gravity.y = gravity.y * smoothing + sample.ay * (1 - smoothing);
    gravity.z = gravity.z * smoothing + sample.az * (1 - smoothing);

    const lx = sample.ax - gravity.x;
    const ly = sample.ay - gravity.y;
    const lz = sample.az - gravity.z;
    const magnitude = Math.hypot(lx, ly, lz);
    const now = performance.now();

    if (now - reversalWindowStart > 650) {
      reversalWindowStart = now;
      reversals = 0;
    }

    if (Math.abs(lx) > 2.4) {
      if (lastX !== 0 && Math.sign(lx) !== Math.sign(lastX)) reversals += 1;
      lastX = lx;
    }

    shakeEnergy = Math.max(shakeEnergy * 0.82, clamp(magnitude / 18, 0, 1));

    if (reversals >= 2 && shakeEnergy > 0.62 && now - lastShakeAt > 900) {
      lastShakeAt = now;
      reversals = 0;
      shakeEnergy = 0;
      onShake?.();
    }

    onTilt?.({
      active: true,
      x: clamp(sample.rz / 90, -1, 1),
      y: clamp(sample.ry / 90, -1, 1),
      energy: shakeEnergy,
    });

    frameId = requestAnimationFrame(processSample);
  }

  function handleMotion(event) {
    const acceleration = event.accelerationIncludingGravity;
    const rotation = event.rotationRate;
    if (!acceleration && !rotation) return;
    lastSample = {
      ax: acceleration?.x ?? 0,
      ay: acceleration?.y ?? 0,
      az: acceleration?.z ?? 0,
      rx: rotation?.alpha ?? 0,
      ry: rotation?.beta ?? 0,
      rz: rotation?.gamma ?? 0,
    };
    if (frameId === null) frameId = requestAnimationFrame(processSample);
  }

  async function enable() {
    if (enabled) return true;
    const granted = await requestPermission();
    if (!granted) {
      emitStatus(permission === 'denied' ? 'permission-denied' : 'permission-unavailable');
      return false;
    }
    window.addEventListener('devicemotion', handleMotion, { passive: true });
    enabled = true;
    lastSample = null;
    shakeEnergy = 0;
    reversals = 0;
    lastShakeAt = 0;
    emitStatus('enabled');
    return true;
  }

  function disable() {
    if (!enabled) {
      emitStatus('disabled');
      return;
    }
    window.removeEventListener('devicemotion', handleMotion);
    if (frameId !== null) {
      cancelAnimationFrame(frameId);
      frameId = null;
    }
    enabled = false;
    lastSample = null;
    onTilt?.({ active: false, x: 0, y: 0, energy: 0 });
    emitStatus('disabled');
  }

  function handleVisibility() {
    if (document.hidden && frameId !== null) {
      cancelAnimationFrame(frameId);
      frameId = null;
    } else if (!document.hidden && enabled && lastSample && frameId === null) {
      frameId = requestAnimationFrame(processSample);
    }
  }

  document.addEventListener('visibilitychange', handleVisibility);

  return {
    get supported() {
      return supported;
    },
    get enabled() {
      return enabled;
    },
    async toggle() {
      if (enabled) {
        disable();
        return false;
      }
      return enable();
    },
    disable,
    destroy() {
      disable();
      document.removeEventListener('visibilitychange', handleVisibility);
    },
  };
}
