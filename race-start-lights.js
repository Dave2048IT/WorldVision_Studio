const COUNTDOWN_LIGHTS_START_AT = 0;
const COUNTDOWN_LIGHTS_GO_AT = 0.8663;

const COUNTDOWN_LIGHTS_SECOND_RED_AT =
  COUNTDOWN_LIGHTS_START_AT + (COUNTDOWN_LIGHTS_GO_AT - COUNTDOWN_LIGHTS_START_AT) / 3;

const COUNTDOWN_LIGHTS_THIRD_RED_AT =
  COUNTDOWN_LIGHTS_START_AT + (COUNTDOWN_LIGHTS_GO_AT - COUNTDOWN_LIGHTS_START_AT) * 2 / 3;

let countdownLightSyncTimer = null;
let countdownLightFlyTimer = null;
let countdownLightEndedHandler = null;

function setCountdownLightState(redCount, greenOn = false) {
  const stage = document.getElementById('presStartLightStage');
  if (!stage) return;

  stage.querySelectorAll('[data-start-light="red"]').forEach((light, index) => {
    light.classList.toggle('is-lit', index < redCount);
  });

  stage.querySelectorAll('[data-start-light="green"]').forEach(light => {
    light.classList.toggle('is-lit', greenOn);
  });
}

function resetCountdownLights() {
  clearInterval(countdownLightSyncTimer);
  clearTimeout(countdownLightFlyTimer);

  countdownLightSyncTimer = null;
  countdownLightFlyTimer = null;

  if (countdownLightEndedHandler) {
    jingleAudio.removeEventListener('ended', countdownLightEndedHandler);
    countdownLightEndedHandler = null;
  }

  const stage = document.getElementById('presStartLightStage');

  if (stage) {
    stage.classList.remove('is-visible', 'is-flying');
  }

  setCountdownLightState(0, false);
}

function startCountdownLights() {
  resetCountdownLights();

  const stage = document.getElementById('presStartLightStage');
  if (!stage || !jingleAudio) return;

  void stage.offsetWidth;
  stage.classList.add('is-visible');

  // Countdown startet mit einem roten Licht.
  setCountdownLightState(1, false);

  let goTriggered = false;

  const activateGo = () => {
    if (goTriggered) return;
    goTriggered = true;

    clearInterval(countdownLightSyncTimer);
    countdownLightSyncTimer = null;

    if (countdownLightEndedHandler) {
      jingleAudio.removeEventListener('ended', countdownLightEndedHandler);
      countdownLightEndedHandler = null;
    }

    // Rot aus, Grün an.
    setCountdownLightState(0, true);

    // Start the presentation stopwatch at the exact GO signal.
    startPresStopwatch();
    
    // Ampel eine Sekunde nach GO ausblenden und wegfliegen lassen.
    countdownLightFlyTimer = setTimeout(() => {
      stage.classList.add('is-flying');
      countdownLightFlyTimer = null;
    }, 1000);
  };

  const syncLightsWithAudio = () => {
    const duration = jingleAudio.duration;
    if (!Number.isFinite(duration) || duration <= 0) return;

    const progress = jingleAudio.currentTime / duration;

    if (progress >= COUNTDOWN_LIGHTS_GO_AT) {
      activateGo();
    } else if (progress >= COUNTDOWN_LIGHTS_THIRD_RED_AT) {
      setCountdownLightState(3, false);
    } else if (progress >= COUNTDOWN_LIGHTS_SECOND_RED_AT) {
      setCountdownLightState(2, false);
    } else {
      setCountdownLightState(1, false);
    }
  };

  countdownLightEndedHandler = activateGo;
  jingleAudio.addEventListener('ended', countdownLightEndedHandler);

  countdownLightSyncTimer = setInterval(syncLightsWithAudio, 25);
}

function showCountdownLightStage() {
  const stage = document.getElementById('presStartLightStage');
  if (!stage) return;

  stage.classList.remove('is-flying');
  stage.classList.add('is-visible');
}
