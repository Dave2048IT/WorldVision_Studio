
(() => {
  'use strict';

  const VERSION = '2.0.0';

  const PHASES = [
    { name: 'Phantom Road', duration: 8000 },
    { name: 'Fire Field Final Lap', duration: 6000, delay: 11000 },
    { name: 'Startlichter', duration: 5000 },
    { name: 'Kombinierter Belastungstest', duration: 8000 }
  ];

  const TOTAL_DURATION = PHASES.reduce(
    (total, phase) => total + phase.duration + (phase.delay || 0),
    0
  );

  let root = null;
  let scene = null;
  let panel = null;
  let running = false;
  let cancelRequested = false;
  let activeMetrics = null;
  let fireTimers = [];
  let phaseTimers = [];
  let results = [];

  function createScene() {
    const original = document.getElementById('presentation');

    if (!original) {
      throw new Error('Die originale Präsentationsansicht wurde nicht gefunden.');
    }

    root = document.createElement('div');
    root.id = 'wvBenchmarkRoot';

    root.style.cssText = `
      position: fixed;
      inset: 0;
      z-index: 12000;
      overflow: hidden;
      background: #070916;
    `;

    // Die vollständige originale Präsentation übernehmen.
    scene = original.cloneNode(true);

    // Doppelte IDs vermeiden.
    scene.removeAttribute('id');
    scene.querySelectorAll('[id]').forEach(element => {
      element.removeAttribute('id');
    });

    scene.classList.add('on');
    scene.classList.remove(
      'phantom-rainbow',
      'fire-field',
      'host-confetti-active',
      'pres-start-covered'
    );

    scene.setAttribute('aria-hidden', 'true');

    // Eigene Darstellung innerhalb des Benchmark-Fensters.
    scene.style.position = 'absolute';
    scene.style.inset = '0';
    scene.style.zIndex = '1';

    root.appendChild(scene);

    panel = document.createElement('div');
    panel.id = 'wvBenchmarkPanel';

    panel.style.cssText = `
      position: absolute;
      z-index: 2;
      top: 20px;
      left: 20px;
      width: min(460px, calc(100vw - 40px));
      max-height: calc(100vh - 40px);
      overflow-y: auto;
      padding: 22px;
      border: 1px solid #343b61;
      border-radius: 17px;
      background: #10152aee;
      color: #f4f5ff;
      box-shadow: 0 15px 50px #0009;
      font: 13px/1.5 system-ui, sans-serif;
      backdrop-filter: blur(15px);
    `;

    panel.innerHTML = `
      <div style="font-size:11px;letter-spacing:2px;color:#f4c76b;font-weight:800">
        WORLDVISION STUDIO · PERFORMANCE v${VERSION}
      </div>

      <h2 style="margin:8px 0;font-size:23px">
        Performance Benchmark
      </h2>

      <p style="color:#aeb8d7">
        Test deiner originalen WorldVision Animationen.
      </p>

      <div id="wvBenchmarkStatus" style="margin:18px 0 8px;font-weight:700">
        Bereit für den Leistungstest.
      </div>

      <div style="height:7px;background:#293151;border-radius:20px;overflow:hidden">
        <div id="wvBenchmarkProgress"
          style="height:100%;width:0;background:linear-gradient(90deg,#e85d9b,#f4c76b);transition:width .2s">
        </div>
      </div>

      <div style="display:flex;gap:8px;margin-top:16px">
        <button id="wvBenchmarkStart" class="btn primary">
          Test starten
        </button>
        <button id="wvBenchmarkCancel" class="btn">
          Schließen
        </button>
      </div>

      <div id="wvBenchmarkSummary"></div>
      <div id="wvBenchmarkResults" style="margin-top:16px"></div>

      <p style="margin-top:18px;color:#7f8aaa;font-size:11px">
        Messdauer: ungefähr 38 Sekunden.
        Es werden keine direkten CPU- oder GPU-Auslastungswerte ausgelesen.
      </p>
    `;

    root.appendChild(panel);
    document.body.appendChild(root);

    // Nur Bedienelemente der kopierten Präsentation ausblenden.
    const style = document.createElement('style');
    style.id = 'wvBenchmarkStyles';
    style.textContent = `
      #wvBenchmarkScene .pres-top > .row.wrap,
      #wvBenchmarkScene .pres-controls {
        display: none !important;
      }
    `;

    // Der Klon bekommt eine eindeutige Klasse.
    scene.id = 'wvBenchmarkScene';
    root.appendChild(style);

    return scene;
  }

  function setStatus(message) {
    const element = panel?.querySelector('#wvBenchmarkStatus');
    if (element) element.textContent = message;
  }

  function setProgress(value) {
    const element = panel?.querySelector('#wvBenchmarkProgress');
    if (element) {
      element.style.width = `${Math.max(0, Math.min(100, value))}%`;
    }
  }

  function wait(ms) {
    return new Promise(resolve => {
      const timer = setTimeout(() => resolve(!cancelRequested), ms);
      phaseTimers.push(timer);
    });
  }

  async function waitWithCountdown(ms, label) {
    const end = performance.now() + ms;

    while (performance.now() < end) {
      if (cancelRequested) return false;

      const remaining = Math.ceil((end - performance.now()) / 1000);

      setStatus(`${label} · Start in ${remaining} Sekunden ...`);

      if (!(await wait(Math.min(250, end - performance.now())))) {
        return false;
      }
    }

    return !cancelRequested;
  }

  function clearTimers() {
    fireTimers.forEach(timer => {
      clearInterval(timer);
      clearTimeout(timer);
    });

    phaseTimers.forEach(clearTimeout);

    fireTimers = [];
    phaseTimers = [];
  }

  function resetScene() {
    clearTimers();

    if (!scene) return;

    scene.classList.remove('phantom-rainbow', 'fire-field');

    scene.querySelectorAll('.fire-streak, .fire-spark').forEach(element => {
      element.remove();
    });

    const flagsLayer = scene.querySelector('.pres-sprint-flags');
    flagsLayer?.replaceChildren();

    const stage = scene.querySelector('.pres-start-light-stage');

    if (stage) {
      stage.classList.remove('is-visible', 'is-flying');

      stage.querySelectorAll('.pres-start-light-bulb').forEach(bulb => {
        bulb.classList.remove('is-lit');
      });
    }
  }

  // Feuerstrahlen entsprechend der originalen script.js.
  function createFireStreak() {
    const streak = document.createElement('div');
    streak.className = 'fire-streak';

    streak.style.left = `${Math.random() * 100}%`;

    const roll = Math.random();

    let width;
    let height;
    let opacity;
    let glow;

    if (roll < 0.70) {
      width = 12 + Math.random() * 20;
      height = 100 + Math.random() * 200;
      opacity = 0.8;
      glow = 1;
    } else if (roll < 0.90) {
      width = 22 + Math.random() * 22;
      height = 150 + Math.random() * 200;
      opacity = 0.95;
      glow = 1.5;
    } else {
      width = 30 + Math.random() * 25;
      height = 180 + Math.random() * 180;
      opacity = 1;
      glow = 2;
    }

    streak.style.setProperty('--fire-width', `${width}px`);
    streak.style.setProperty('--fire-height', `${height}px`);
    streak.style.setProperty('--fire-opacity', opacity);
    streak.style.setProperty('--fire-glow', glow);
    streak.style.setProperty(
      '--fire-flicker-duration',
      `${0.25 + Math.random() * 0.45}s`
    );
    streak.style.setProperty(
      '--fire-duration',
      `${1.2 + Math.random() * 1.3}s`
    );

    streak.addEventListener('animationend', () => streak.remove(), {
      once: true
    });

    scene.appendChild(streak);
  }

  // Feuerfunken entsprechend der originalen script.js.
  function createFireSpark() {
    const spark = document.createElement('div');
    spark.className = 'fire-spark';

    spark.style.left = `${Math.random() * 100}%`;

    spark.style.setProperty(
      '--spark-drift',
      `${(Math.random() - 0.5) * 100}px`
    );

    spark.style.setProperty(
      '--spark-size',
      `${2 + Math.random() * 4}px`
    );

    spark.style.setProperty(
      '--spark-duration',
      `${0.7 + Math.random() * 1.3}s`
    );

    spark.addEventListener('animationend', () => spark.remove(), {
      once: true
    });

    scene.appendChild(spark);
  }

  function startFireEffects() {
    // Final-Lap-Intervalle aus der originalen script.js.
    fireTimers.push(setInterval(createFireStreak, 125));
    fireTimers.push(setInterval(createFireSpark, 45));
  }

  function startCountdownLights() {
    const stage = scene.querySelector('.pres-start-light-stage');

    if (!stage) {
      throw new Error('Die originalen Startlichter wurden nicht gefunden.');
    }

    const red = [...stage.querySelectorAll('[data-start-light="red"]')];
    const green = [...stage.querySelectorAll('[data-start-light="green"]')];

    stage.classList.add('is-visible');

    function setRed(count) {
      red.forEach((light, index) => {
        light.classList.toggle('is-lit', index < count);
      });
    }

    function setGreen(enabled) {
      green.forEach(light => {
        light.classList.toggle('is-lit', enabled);
      });
    }

    setRed(1);
    setGreen(false);

    phaseTimers.push(setTimeout(() => setRed(2), 1433));
    phaseTimers.push(setTimeout(() => setRed(3), 2866));

    // GO nach ungefähr 4,3 Sekunden.
    phaseTimers.push(setTimeout(() => {
      setRed(0);
      setGreen(true);
    }, 4300));

    phaseTimers.push(setTimeout(() => {
      stage.classList.add('is-flying');
    }, 5300));
  }

  // Zwanzig Flaggen starten gemeinsam an der Startlinie und rücken
  // während jeder Messphase in mehreren sichtbaren Schritten nach oben.
  function startSprintFlagMovement() {
    const flagsLayer = scene.querySelector('.pres-sprint-flags');
    if (!flagsLayer) return;

    const countries = [
      'de', 'us', 'gb', 'fr',
      'it', 'es', 'pt', 'nl',
      'be', 'ch', 'at', 'se',
      'no', 'fi', 'dk', 'pl',
      'cz', 'gr', 'ie', 'au'
    ];

    const flags = countries.map((country, index) => {
      const flag = document.createElement('div');
      flag.className = 'pres-sprint-flag';
      flag.setAttribute('aria-label', `Flagge ${country.toUpperCase()}`);
      flag.style.left = `${14 + (index % 4) * 24}%`;
      flag.style.top = `${80 + Math.floor(index / 4) * 4}%`;
      flag.style.width = '30px';
      flag.style.height = '25px';
      flag.style.padding = '2px';
      flag.style.transition = 'top 850ms cubic-bezier(.22, 1, .36, 1)';
      flag.style.zIndex = String(10 + index);

      const image = document.createElement('img');
      image.className = 'country-flag';
      image.src = `https://flagcdn.com/w40/${country}.png`;
      image.alt = country.toUpperCase();
      image.loading = 'eager';
      image.decoding = 'async';

      flag.appendChild(image);
      flagsLayer.appendChild(flag);
      return flag;
    });

    let step = 0;
    const movementTimer = setInterval(() => {
      step++;

      flags.forEach(flag => {
        const currentTop = Number.parseFloat(flag.style.top) || 0;
        flag.style.top = `${Math.max(8, currentTop - 7)}%`;
      });

      if (step >= 5) {
        clearInterval(movementTimer);
      }
    }, 1100);

    phaseTimers.push(movementTimer);
  }

  function createMetrics() {
    return {
      start: performance.now(),
      frames: [],
      longTasks: [],
      longAnimations: []
    };
  }

  function startMeasurement() {
    activeMetrics = createMetrics();

    let previousFrame = 0;
    let requestId = null;

    function frame(now) {
      if (!activeMetrics) return;

      if (previousFrame > 0) {
        activeMetrics.frames.push(now - previousFrame);
      }

      previousFrame = now;
      requestId = requestAnimationFrame(frame);
    }

    requestId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(requestId);

      const metrics = activeMetrics;
      activeMetrics = null;

      return calculateMetrics(metrics);
    };
  }

  function calculateMetrics(metrics) {
    const frames = metrics.frames;
    const elapsed = performance.now() - metrics.start;

    if (!frames.length) {
      return {
        fps: 0,
        averageFrame: 0,
        p95: 0,
        slowFrames: 0,
        verySlowFrames: 0,
        longestFrame: 0,
        longTasks: metrics.longTasks.length,
        longAnimations: metrics.longAnimations.length
      };
    }

    const sorted = [...frames].sort((a, b) => a - b);

    const averageFrame =
      frames.reduce((sum, value) => sum + value, 0) / frames.length;

    return {
      fps: frames.length / (elapsed / 1000),
      averageFrame,
      p95: sorted[Math.min(
        sorted.length - 1,
        Math.floor(sorted.length * 0.95)
      )],
      slowFrames: frames.filter(value => value > 16.9).length,
      verySlowFrames: frames.filter(value => value > 33.33).length,
      longestFrame: Math.max(...frames),
      longTasks: metrics.longTasks.length,
      longAnimations: metrics.longAnimations.length
    };
  }

  let longTaskObserver = null;
  let animationObserver = null;

  function setupObservers() {
    if (!('PerformanceObserver' in window)) return;

    try {
      longTaskObserver = new PerformanceObserver(list => {
        if (activeMetrics) {
          activeMetrics.longTasks.push(
            ...list.getEntries().map(entry => entry.duration)
          );
        }
      });

      longTaskObserver.observe({
        type: 'longtask',
        buffered: false
      });
    } catch (_) {
      longTaskObserver = null;
    }

    try {
      animationObserver = new PerformanceObserver(list => {
        if (activeMetrics) {
          activeMetrics.longAnimations.push(
            ...list.getEntries().map(entry => entry.duration)
          );
        }
      });

      animationObserver.observe({
        type: 'long-animation-frame',
        buffered: false
      });
    } catch (_) {
      animationObserver = null;
    }
  }

  function stopObservers() {
    longTaskObserver?.disconnect();
    animationObserver?.disconnect();

    longTaskObserver = null;
    animationObserver = null;
  }

  function assess(metrics) {
    if (metrics.fps >= 58 && metrics.p95 <= 20) {
      return 'Sehr flüssig';
    }

    if (metrics.fps >= 50) {
      return 'Überwiegend flüssig';
    }

    if (metrics.fps >= 30) {
      return 'Sichtbare Einbrüche';
    }

    return 'Starke Leistungseinbrüche';
  }

  function renderResults() {
    const container = panel.querySelector('#wvBenchmarkResults');
    container.replaceChildren();

    results.forEach(result => {
      const row = document.createElement('div');

      row.style.cssText = `
        padding: 12px 0;
        border-top: 1px solid #303858;
      `;

      const title = document.createElement('strong');
      title.textContent = result.name;

      const details = document.createElement('div');
      details.style.color = '#aeb8d7';
      details.textContent =
        `${result.fps.toFixed(1)} FPS · ` +
        `${result.averageFrame.toFixed(2)} ms Ø Framezeit · ` +
        `${result.p95.toFixed(2)} ms P95`;

      const extra = document.createElement('div');
      extra.style.color = '#aeb8d7';
      extra.textContent =
        `${result.slowFrames} langsame Frames · ` +
        `${result.verySlowFrames} sehr langsame Frames · ` +
        `${result.longTasks} Long Tasks`;

      const rating = document.createElement('div');
      rating.style.marginTop = '4px';
      rating.style.color = '#f4c76b';
      rating.textContent = assess(result);

      row.append(title, details, extra, rating);
      container.appendChild(row);
    });
  }

  function showResults() {
    const average = results.length
      ? results.reduce((sum, item) => sum + item.fps, 0) / results.length
      : 0;

    const summary = document.createElement('p');
    summary.style.color = '#aeb8d7';
    summary.textContent =
      `Durchschnitt aller abgeschlossenen Tests: ${average.toFixed(1)} FPS.`;

    panel.querySelector('#wvBenchmarkSummary').replaceChildren(summary);

    renderResults();

    setStatus('Benchmark abgeschlossen.');
    setProgress(100);

    panel.querySelector('#wvBenchmarkStart').textContent = 'Erneut testen';
    panel.querySelector('#wvBenchmarkCancel').textContent = 'Schließen';
  }

  async function runBenchmark() {
    if (running) return;

    running = true;
    cancelRequested = false;
    results = [];

    panel.querySelector('#wvBenchmarkStart').disabled = true;
    panel.querySelector('#wvBenchmarkCancel').textContent = 'Abbrechen';
    panel.querySelector('#wvBenchmarkSummary').replaceChildren();
    panel.querySelector('#wvBenchmarkResults').replaceChildren();

    setupObservers();

    let elapsed = 0;

    try {
      for (const phase of PHASES) {
        if (cancelRequested) break;

        resetScene();

        setStatus(`${phase.name}: Vorbereitung ...`);

        if (phase.name === 'Phantom Road') {
          scene.classList.add('phantom-rainbow');
        }

        if (phase.name === 'Fire Field Final Lap') {
          scene.classList.add('fire-field');

          // Die originalen Feuerstrahlen starten erst nach elf Sekunden.
          if (!(await waitWithCountdown(
            phase.delay,
            'Fire Field · Originale Wartezeit'
          ))) break;

          startFireEffects();
        }

        if (phase.name === 'Startlichter') {
          startCountdownLights();
        }

        if (phase.name === 'Kombinierter Belastungstest') {
          scene.classList.add('phantom-rainbow', 'fire-field');

          startCountdownLights();
          startFireEffects();
        }

        if (cancelRequested) break;

        startSprintFlagMovement();

        setStatus(`${phase.name}: Messung läuft ...`);

        const finishMeasurement = startMeasurement();

        const completed = await wait(phase.duration);
        const metrics = finishMeasurement();

        if (!completed) break;

        results.push({
          name: phase.name,
          ...metrics
        });

        elapsed += phase.duration + (phase.delay || 0);

        setProgress(elapsed / TOTAL_DURATION * 100);
        renderResults();
      }

      if (cancelRequested) {
        setStatus('Benchmark abgebrochen.');
      } else {
        showResults();
      }
    } catch (error) {
      console.error('WorldVision Performance Benchmark:', error);
      setStatus(`Fehler: ${error.message}`);
    } finally {
      clearTimers();
      stopObservers();
      activeMetrics = null;
      resetScene();

      running = false;

      panel.querySelector('#wvBenchmarkStart').disabled = false;

      if (cancelRequested) {
        panel.querySelector('#wvBenchmarkStart').textContent = 'Erneut testen';
        panel.querySelector('#wvBenchmarkCancel').textContent = 'Schließen';
      }
    }
  }

  function closeBenchmark() {
    if (running) {
      cancelRequested = true;
      setStatus('Abbruch wird vorbereitet ...');
      return;
    }

    clearTimers();
    stopObservers();

    root?.remove();

    root = null;
    scene = null;
    panel = null;
  }

  function openBenchmark() {
    if (root) return;

    try {
      createScene();
    } catch (error) {
      console.error(error);
      alert(error.message);
      return;
    }

    panel.querySelector('#wvBenchmarkStart').addEventListener(
      'click',
      runBenchmark
    );

    panel.querySelector('#wvBenchmarkCancel').addEventListener(
      'click',
      closeBenchmark
    );
  }

  function install() {
    const topActions = document.getElementById('topActions');

    if (!topActions) {
      console.error('WorldVision Benchmark: #topActions wurde nicht gefunden.');
      return;
    }

    if (topActions.querySelector('[data-worldvision-benchmark]')) return;

    const button = document.createElement('button');

    button.className = 'btn';
    button.dataset.worldvisionBenchmark = 'true';
    button.textContent = '⚡ Quick Performance Test';
    button.title = 'Leistung der WorldVision Animationen testen';

    button.addEventListener('click', openBenchmark);

    topActions.appendChild(button);

    console.info(`WorldVision Performance Benchmark v${VERSION} geladen.`);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', install, { once: true });
  } else {
    install();
  }
})();
