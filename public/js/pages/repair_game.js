import { tg, render, send_fetch, showToast } from '../script.js';

export async function RepairGame() {
  const user = tg.initDataUnsafe.user;

  let lastFormattedTime = null;

  let repairStartTime = 0;
  let repairTimerInterval = null;
  let repairGameRunning = false;
  let repairAnimationFrame = null;
  let repairCurrentPart = 0;
  let repairParts = [];
  let repairSlots = [];
  let repairDraggedPart = null;
  let repairDragOffsetX = 0;
  let repairDragOffsetY = 0;
  let repairDragPointerId = null;

  const loadedImages = {};

  let pumpActive = false;
  let pumpValue = 0;
  let pumpMaxValue = 100;
  let pumpDecreaseRate = 0.3;
  let pumpIncreaseAmount = 5;
  let pumpInterval = null;
  let pumpContainer = null;
  let pumpFill = null;
  let pumpPercent = null;
  let pumpButton = null;
  let lastPumpPercent = -1;
  let pumpStopped = false;

  let engineActive = false;
  let engineMarker = 0;
  let engineDirection = 1;
  let engineSpeed = 2.0;
  let engineTargetMin = 0;
  let engineTargetMax = 0;
  let engineContainer = null;
  let engineMarkerEl = null;
  let engineResult = null;
  let engineFailed = false;
  let engineFailTimer = null;
  let engineRafId = null;
  let engineZoneEl = null;
  let engineHint = null;

  const RG_SNAP_DISTANCE = 70;

  const IMAGE_PATH = "images/repairGame/";

  const IMAGE_SIZES = {
    car: { width: 140, height: 340 },
    wheel: { width: 70, height: 70 },
    front_wing: { width: 145, height: 45 },
    rear_wing: { width: 125, height: 40 },
    engine: { width: 70, height: 95 }
  };

  const PART_ORDER = ["fl", "fr", "rl", "rr", "front-wing", "rear-wing", "engine"];

  const PART_STAGE_MAP = {};
  PART_ORDER.forEach((id, index) => {
    PART_STAGE_MAP[id] = index + 1;
  });

  const RG_PARTS = [
    { id: "fl", name: "Переднее левое", x: -95, y: 115, image: "колесо.png", imageSize: "wheel" },
    { id: "fr", name: "Переднее правое", x: 95, y: 115, image: "колесо.png", imageSize: "wheel" },
    { id: "rl", name: "Заднее левое", x: -95, y: -115, image: "колесо.png", imageSize: "wheel" },
    { id: "rr", name: "Заднее правое", x: 95, y: -115, image: "колесо.png", imageSize: "wheel" },
    { id: "front-wing", name: "Переднее крыло", x: 0, y: 200, image: "переднее_крыло.png", imageSize: "front_wing" },
    { id: "rear-wing", name: "Заднее крыло", x: 0, y: -200, image: "заднее_крыло.png", imageSize: "rear_wing" },
    { id: "engine", name: "Двигатель", x: 0, y: -65, image: "двигатель.png", imageSize: "engine" }
  ];

  let currentCarStage = 0;

  function getScreenSize() {
    return {
      width: window.innerWidth,
      height: window.innerHeight
    };
  }

  function createPumpUI() {
    const old = document.getElementById("RG_pump_container");
    if (old) old.remove();

    const screen = getScreenSize();
    const isMobile = screen.width < 500;
    const containerWidth = Math.min(screen.width - 40, 320);
    const bottomPos = isMobile ? '60px' : '100px';
    const borderRadius = isMobile ? '16px' : '24px';
    const padding = isMobile ? '15px 20px' : '25px 35px';
    const titleSize = isMobile ? '16px' : '20px';
    const titleMargin = isMobile ? '12px' : '18px';
    const percentSize = isMobile ? '28px' : '36px';
    const buttonSize = isMobile ? '80px' : '110px';
    const buttonFontSize = isMobile ? '14px' : '20px';
    const barHeight = isMobile ? '140px' : '200px';
    const barWidth = isMobile ? '35px' : '45px';
    const gap = isMobile ? '20px' : '35px';
    const hintSize = isMobile ? '11px' : '14px';

    const container = document.createElement("div");
    container.id = "RG_pump_container";
    container.className = "pump-container";
    container.style.cssText = `
      bottom: ${bottomPos};
      border-radius: ${borderRadius};
      padding: ${padding};
      width: ${containerWidth}px;
      max-width: 90vw;
    `;

    container.innerHTML = `
      <div class="pump-title" style="font-size: ${titleSize}; margin-bottom: ${titleMargin};">
      НАКАЧАЙ ШИНЫ БЫСТРЕЕ
      </div>
      <div class="pump-content" style="gap: ${gap};">
        <div class="pump-bar-wrap" style="width: ${barWidth}; height: ${barHeight}; border-radius: 10px;">
          <div id="RG_pump_fill" class="pump-bar-fill"></div>
        </div>
        <div style="display: flex; flex-direction: column; align-items: center; gap: ${isMobile ? '8px' : '12px'};">
          <div id="RG_pump_percent" class="pump-percent" style="font-size: ${percentSize};">0%</div>
          <button id="RG_pump_button" class="pump-button" style="
            width: ${buttonSize};
            height: ${buttonSize};
            font-size: ${buttonFontSize};
          ">
            КЛИКАЙ!
          </button>
          <div class="pump-hint" style="font-size: ${hintSize};">БЫСТРО КЛИКАЙ</div>
        </div>
      </div>
    `;

    document.body.appendChild(container);
    return container;
  }

  function createEngineUI() {
    const old = document.getElementById("RG_engine_container");
    if (old) old.remove();

    const screen = getScreenSize();
    const isMobile = screen.width < 500;
    const containerWidth = Math.min(screen.width - 40, 500);
    const bottomPos = isMobile ? '60px' : '120px';
    const borderRadius = isMobile ? '16px' : '24px';
    const padding = isMobile ? '15px 20px' : '25px 35px';
    const titleSize = isMobile ? '16px' : '20px';
    const titleMargin = isMobile ? '12px' : '18px';
    const trackHeight = isMobile ? '40px' : '60px';
    const markerHeight = isMobile ? '56px' : '76px';
    const markerTop = isMobile ? '-6px' : '-8px';
    const labelSize = isMobile ? '10px' : '12px';
    const hintSize = isMobile ? '12px' : '14px';
    const resultSize = isMobile ? '16px' : '18px';
    const resultMargin = isMobile ? '8px' : '10px';
    const hintMargin = isMobile ? '10px' : '15px';

    const container = document.createElement("div");
    container.id = "RG_engine_container";
    container.className = "engine-container";
    container.style.cssText = `
      bottom: ${bottomPos};
      border-radius: ${borderRadius};
      padding: ${padding};
      width: ${containerWidth}px;
      max-width: 92vw;
    `;

    container.innerHTML = `
      <div class="engine-title" style="font-size: ${titleSize}; margin-bottom: ${titleMargin};">
      НАСТРОЙ ДВИГАТЕЛЬ
      </div>
      <div class="engine-track" style="height: ${trackHeight}; border-radius: 10px; border: 3px solid #444; overflow: hidden; cursor: pointer; position: relative;" id="RG_engine_track">
        <div id="RG_engine_zone" class="engine-zone" style="
          position: absolute;
          top: 0;
          bottom: 0;
          background: rgba(76, 175, 80, 0.25);
          border-left: 2px solid #4caf50;
          border-right: 2px solid #4caf50;
          left: 40%;
          right: 50%;
        "></div>
        <div id="RG_engine_marker" class="engine-marker" style="
          position: absolute;
          top: ${markerTop};
          left: 0%;
          width: 5px;
          height: ${markerHeight};
          background: #ffc107;
          border-radius: 3px;
          box-shadow: 0 0 20px rgba(255, 193, 7, 0.5);
          transition: none;
        "></div>
      </div>
      <div class="engine-labels" style="display: flex; justify-content: space-between; color: #666; font-size: ${labelSize}; margin-top: 4px; padding: 0 4px;">
        <span>ХОЛОСТОЙ</span>
        <span class="target" style="color: #888; font-size: ${labelSize};">СЕРЕДИНА</span>
        <span>МАКСИМУМ</span>
      </div>
      <div class="engine-hint" style="color: #888; font-size: ${hintSize}; margin-top: ${hintMargin};" id="RG_engine_hint">
        Нажми в нужный момент, чтобы остановить маркер в зелёной зоне!
      </div>
      <div id="RG_engine_result" class="engine-result" style="display: none; font-size: ${resultSize}; margin-top: ${resultMargin}; font-weight: bold;"></div>
    `;

    document.body.appendChild(container);
    return container;
  }

  pumpContainer = createPumpUI();
  pumpFill = document.getElementById("RG_pump_fill");
  pumpPercent = document.getElementById("RG_pump_percent");
  pumpButton = document.getElementById("RG_pump_button");

  engineContainer = createEngineUI();
  const engineTrack = document.getElementById("RG_engine_track");
  engineMarkerEl = document.getElementById("RG_engine_marker");
  engineResult = document.getElementById("RG_engine_result");
  engineHint = document.getElementById("RG_engine_hint");
  engineZoneEl = document.getElementById("RG_engine_zone");

  function rebuildUI() {
    const pumpOld = document.getElementById("RG_pump_container");
    if (pumpOld) pumpOld.remove();
    pumpContainer = createPumpUI();
    pumpFill = document.getElementById("RG_pump_fill");
    pumpPercent = document.getElementById("RG_pump_percent");
    pumpButton = document.getElementById("RG_pump_button");

    const engineOld = document.getElementById("RG_engine_container");
    if (engineOld) engineOld.remove();
    engineContainer = createEngineUI();
    engineMarkerEl = document.getElementById("RG_engine_marker");
    engineResult = document.getElementById("RG_engine_result");
    engineHint = document.getElementById("RG_engine_hint");
    engineZoneEl = document.getElementById("RG_engine_zone");

    pumpButton.addEventListener("pointerdown", pumpPointerDown);
    pumpButton.addEventListener("pointerup", pumpPointerUp);
    pumpButton.addEventListener("pointerleave", pumpPointerLeave);
    pumpButton.addEventListener("pointercancel", pumpPointerCancel);
  }

  function pumpPointerDown(e) {
    e.preventDefault();
    e.stopPropagation();
    if (!pumpActive) return;

    if (pumpStopped) {
      pumpStopped = false;
    }

    pumpValue = Math.min(pumpValue + pumpIncreaseAmount, pumpMaxValue);
    updatePumpUI();

    pumpButton.style.transform = "scale(0.82)";
    pumpButton.style.boxShadow = "0 2px 20px rgba(255, 193, 7, 0.3)";
  }

  function pumpPointerUp(e) {
    e.preventDefault();
    pumpButton.style.transform = "scale(1)";
    pumpButton.style.boxShadow = "0 4px 40px rgba(255, 193, 7, 0.5), inset 0 -4px 10px rgba(0,0,0,0.2)";
  }

  function pumpPointerLeave(e) {
    pumpButton.style.transform = "scale(1)";
    pumpButton.style.boxShadow = "0 4px 40px rgba(255, 193, 7, 0.5), inset 0 -4px 10px rgba(0,0,0,0.2)";
  }

  function pumpPointerCancel(e) {
    pumpButton.style.transform = "scale(1)";
    pumpButton.style.boxShadow = "0 4px 40px rgba(255, 193, 7, 0.5), inset 0 -4px 10px rgba(0,0,0,0.2)";
  }

  pumpButton.addEventListener("pointerdown", pumpPointerDown);
  pumpButton.addEventListener("pointerup", pumpPointerUp);
  pumpButton.addEventListener("pointerleave", pumpPointerLeave);
  pumpButton.addEventListener("pointercancel", pumpPointerCancel);

  engineTrack.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!engineActive || engineFailed) return;

    if (engineMarker >= engineTargetMin && engineMarker <= engineTargetMax) {
      engineActive = false;
      if (engineRafId) {
        cancelAnimationFrame(engineRafId);
        engineRafId = null;
      }
      engineResult.className = "engine-result success";
      engineResult.textContent = "ДВИГАТЕЛЬ НАСТРОЕН!";
      engineResult.style.display = "block";
      engineHint.textContent = "Отлично!";

      setTimeout(finishGame, 600);
    } else {
      engineFailed = true;
      engineActive = false;
      engineContainer.style.borderColor = "#f44336";
      engineResult.className = "engine-result fail";
      engineResult.textContent = "ТРОИТ!";
      engineResult.style.display = "block";
      engineHint.textContent = "Подожди секунду...";

      if (engineRafId) {
        cancelAnimationFrame(engineRafId);
        engineRafId = null;
      }

      if (engineFailTimer) {
        clearTimeout(engineFailTimer);
        engineFailTimer = null;
      }

      engineFailTimer = setTimeout(() => {
        engineFailed = false;
        engineActive = true;
        engineContainer.style.borderColor = "#ffc107";
        engineResult.style.display = "none";
        engineResult.textContent = "";
        engineHint.textContent = "Нажми в нужный момент, чтобы остановить маркер в зелёной зоне!";

        if (engineRafId) {
          cancelAnimationFrame(engineRafId);
          engineRafId = null;
        }
        engineRafId = requestAnimationFrame(engineLoop);
      }, 1000);
    }
  });

  render(`
    <p class="меню-текст" id="RG_main_text">Мини-Игра Пит-стоп</p>

    <div id="menu" class="меню">
      <p class="баланс">
        В этой игре вам предстоит проверить себя в роли целой команды пит-стопа на максималках!
        На пит-стоп заехал сломанный болид, который нуждается в замене деталей, которые будут появляться в случайных местах,
        ваша задача как можно быстрее перетянуть эту деталь на её место. Так же вам будет необходимо
        как можно быстрее накачать шины и откалибровать двигатель болида. Чем быстрее вы полностью отремонтируете болид,
        тем выше будете в топе игроков!
      </p>

      <div class="RG-divider"></div>

      <p class="баланс" id="RG_current_score">Ваше крайнее время: -</p>
      <p class="баланс" id="RG_best_score">Ваше лучшее время: -</p>

      <button id="start_race_game" class="кнопка-меню">Старт</button>
      <button data-page="mini_games_menu" class="кнопка-меню">Назад</button>
    </div>

    <div id="RG_game_container" style="display: none; position: relative; width: 100%; height: 100vh; overflow: hidden; background: repeating-linear-gradient(90deg, transparent 0, transparent 44px, rgba(255,255,255,0.025) 45px), #24282b;">

      <div style="position: absolute; top: 0; bottom: 0; left: 6%; width: 4px; background: #d5a928; opacity: 0.75; pointer-events: none; z-index: 1;"></div>
      <div style="position: absolute; top: 0; bottom: 0; right: 6%; width: 4px; background: #d5a928; opacity: 0.75; pointer-events: none; z-index: 1;"></div>

      <div id="RG_info_panel" style="
        position: absolute;
        top: 10px;
        left: 50%;
        transform: translateX(-50%);
        background: rgba(0, 0, 0, 0.85);
        border: 2px solid #444;
        border-radius: 16px;
        padding: 12px 24px;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 40px;
        z-index: 100;
        backdrop-filter: blur(10px);
        min-width: 320px;
        max-width: 90vw;
        box-shadow: 0 4px 30px rgba(0, 0, 0, 0.5);
      ">
        <div style="display: flex; align-items: center; gap: 10px;">
          <span id="RG_game_timer" style="color: #fff; font-size: 22px; font-weight: bold; font-family: monospace; letter-spacing: 1px;">00:00:000</span>
        </div>
        <div style="display: flex; align-items: center; gap: 10px;">
          <span id="RG_parts_left" class="надпись-деталей">Деталей: 7</span>
        </div>
      </div>

      <div id="RG_countdown" style="
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        font-size: 120px;
        font-weight: bold;
        color: #fff;
        text-shadow: 0 0 60px rgba(255, 255, 255, 0.3);
        z-index: 200;
        display: none;
        font-family: Arial, sans-serif;
        pointer-events: none;
      "></div>

      <canvas id="gameCanvas" style="
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        display: block;
        background: transparent;
        z-index: 2;
        touch-action: none;
      "></canvas>

      <div id="RG_result" style="
        display: none;
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        z-index: 300;
        pointer-events: none;
      ">
        <div id="RG_result_box" style="
          background: rgba(26, 26, 26, 0.95);
          border: 2px solid #4caf50;
          border-radius: 20px;
          padding: 28px 36px;
          text-align: center;
          min-width: 280px;
          max-width: 80%;
          box-shadow: 0 8px 40px rgba(0, 0, 0, 0.6);
          pointer-events: auto;
          backdrop-filter: blur(5px);
        ">
          <div style="color: #4caf50; font-size: 22px; font-weight: bold; margin-bottom: 4px; font-family: 'dop'">ПИТ-СТОП ЗАВЕРШЁН!</div>
          <div id="RG_result_time" style="color: #fff; font-size: 42px; font-weight: bold; font-family: monospace; margin: 12px 0 20px; letter-spacing: 2px;">00:00:000</div>
          <button id="RG_restart" class="кнопка-меню" style="max-width: 80%; margin: 4px 8px; padding: 10px 24px;">Ещё раз</button>
          <button id="RG_back" class="кнопка-меню" style="max-width: 80%; margin: 4px 8px; padding: 10px 24px;">Назад</button>
        </div>
      </div>
    </div>
  `);

  const res = await send_fetch('/get_time_repairGame', { user: user });
  const time_data = res.data;
  document.getElementById("RG_current_score").textContent = `Ваше крайнее время: ${time_data.lastScore || '—'}`;
  document.getElementById("RG_best_score").textContent = `Ваше лучшее время: ${time_data.bestScore || '—'}`;

  const canvas = document.getElementById("gameCanvas");
  const container = document.getElementById("RG_game_container");
  const infoPanel = document.getElementById("RG_info_panel");

  document.getElementById("start_race_game").addEventListener("click", startGame);
  document.getElementById("RG_restart").addEventListener("click", startGame);

  document.getElementById("RG_back").addEventListener("click", async () => {
    if (lastFormattedTime) {
      try {
        const data = {
          user: user,
          time: lastFormattedTime
        };
        const res = await send_fetch('/update_time_repairGame', data);
        if (res.status == 200) {
          showToast('Время прохождения записано!', true);
        }
      } catch (error) {
        showToast(`Ошибка фиксирования результата: ${error}`);
      }
    }
    clearGame();
    RepairGame();
  });

  canvas.addEventListener("pointerdown", pointerDown);
  canvas.addEventListener("pointermove", pointerMove);
  canvas.addEventListener("pointerup", pointerUp);
  canvas.addEventListener("pointercancel", pointerUp);

  canvas.addEventListener("touchstart", (e) => {
    e.preventDefault();
  }, { passive: false });

  function loadImages(callback) {
    const uniqueImages = new Set();

    for (let i = 0; i <= RG_PARTS.length; i++) {
      if (i === 0) {
        uniqueImages.add("болид.png");
      } else {
        uniqueImages.add(`болид${i}.png`);
      }
    }

    RG_PARTS.forEach(p => uniqueImages.add(p.image));

    const imagesToLoad = Array.from(uniqueImages);
    let loaded = 0;
    const total = imagesToLoad.length;

    if (total === 0) {
      callback();
      return;
    }

    imagesToLoad.forEach(imageName => {
      const img = new Image();
      const fullPath = IMAGE_PATH + imageName;

      img.onload = () => {
        loadedImages[imageName] = img;
        loaded++;
        if (loaded === total) {
          callback();
        }
      };

      img.onerror = () => {
        console.warn(`Не удалось загрузить изображение: ${fullPath}`);
        loaded++;
        if (loaded === total) {
          callback();
        }
      };

      img.src = fullPath;
    });
  }

  function getImageSize(key) {
    return IMAGE_SIZES[key] || { width: 58, height: 58 };
  }

  function startGame() {
    const menu = document.getElementById("menu");
    const countdown = document.getElementById("RG_countdown");
    const result = document.getElementById("RG_result");

    clearGame();

    menu.style.display = "none";
    result.style.display = "none";
    container.style.display = "block";
    canvas.style.display = "block";
    infoPanel.style.display = "flex";
    pumpContainer.style.display = "none";
    engineContainer.style.display = "none";

    repairGameRunning = false;
    repairCurrentPart = 0;
    repairParts = [];
    repairDraggedPart = null;
    repairDragPointerId = null;
    currentCarStage = 0;
    pumpActive = false;
    pumpValue = 0;
    lastPumpPercent = -1;
    pumpStopped = false;
    engineActive = false;
    engineMarker = 0;
    engineDirection = 1;

    resizeCanvas();
    createSlots();

    loadImages(() => {
      drawGame();

      let count = 3;

      countdown.style.display = "block";
      countdown.textContent = count;

      const countdownInterval = setInterval(() => {
        count--;

        if (count > 0) {
          countdown.textContent = count;
        } else {
          clearInterval(countdownInterval);
          countdown.textContent = "GO!";

          setTimeout(() => {
            countdown.style.display = "none";
            repairGameRunning = true;

            startTimer();
            spawnPart();
          }, 500);
        }
      }, 1000);
    });
  }

  function resizeCanvas() {
    const dpr = window.devicePixelRatio || 1;
    const rect = container.getBoundingClientRect();

    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;

    canvas.style.width = rect.width + "px";
    canvas.style.height = rect.height + "px";

    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function getCenter() {
    const rect = container.getBoundingClientRect();
    return {
      x: rect.width / 2,
      y: rect.height / 2
    };
  }

  function createSlots() {
    repairSlots = RG_PARTS.map(part => ({
      ...part,
      installed: false
    }));
  }

  function spawnPart() {
    if (!repairGameRunning || repairCurrentPart >= RG_PARTS.length) {
      return;
    }

    repairParts = [];

    const part = RG_PARTS[repairCurrentPart];
    const position = getRandomPosition();

    repairParts.push({
      ...part,
      x: position.x,
      y: position.y,
      dragging: false
    });

    updatePartsCounter();
  }

  function getRandomPosition() {
    const rect = container.getBoundingClientRect();
    const center = getCenter();
    const margin = 70;
    const topOffset = 70;

    for (let i = 0; i < 100; i++) {
      const x = margin + Math.random() * (rect.width - margin * 2);
      const y = topOffset + margin + Math.random() * (rect.height - topOffset - margin * 2);

      if (Math.hypot(x - center.x, y - center.y) < 190) {
        continue;
      }

      return { x, y };
    }

    return {
      x: margin + Math.random() * (rect.width - margin * 2),
      y: topOffset + margin + Math.random() * (rect.height - topOffset - margin * 2)
    };
  }

  function drawGame() {
    if (!canvas || canvas.style.display === "none") {
      return;
    }

    const ctx = canvas.getContext("2d");
    const rect = container.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const center = getCenter();

    ctx.clearRect(0, 0, width, height);

    drawCar(ctx, center.x, center.y);
    drawSlots(ctx, center.x, center.y);
    drawParts(ctx);

    repairAnimationFrame = requestAnimationFrame(drawGame);
  }

  function drawCar(ctx, x, y) {
    let carImageName;
    if (currentCarStage === 0) {
      carImageName = "болид.png";
    } else {
      carImageName = `болид${currentCarStage}.png`;
    }

    const img = loadedImages[carImageName];

    ctx.save();
    ctx.translate(x, y);

    if (img) {
      const size = IMAGE_SIZES.car;
      ctx.drawImage(img, -size.width / 2, -size.height / 2, size.width, size.height);
    } else {
      ctx.fillStyle = "#303030";
      ctx.strokeStyle = "#888";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-70, -170, 140, 340, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#666";
      ctx.font = "14px Arial";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(`СТАДИЯ ${currentCarStage}`, 0, 0);
    }

    ctx.restore();
  }

  function drawSlots(ctx, cx, cy) {
    repairSlots.forEach(slot => {
      if (slot.installed) {
        return;
      }

      const x = cx + slot.x;
      const y = cy - slot.y;

      const isTarget = repairDraggedPart && repairDraggedPart.id === slot.id;
      const distance = repairDraggedPart ? Math.hypot(repairDraggedPart.x - x, repairDraggedPart.y - y) : Infinity;
      const isNearTarget = isTarget && distance <= RG_SNAP_DISTANCE;

      ctx.save();

      let slotWidth = 58;
      let slotHeight = 58;

      if (slot.id === "fl" || slot.id === "fr" || slot.id === "rl" || slot.id === "rr") {
        slotWidth = 70;
        slotHeight = 70;
      } else if (slot.id === "front-wing") {
        slotWidth = 155;
        slotHeight = 55;
      } else if (slot.id === "rear-wing") {
        slotWidth = 135;
        slotHeight = 50;
      } else if (slot.id === "engine") {
        slotWidth = 80;
        slotHeight = 105;
      }

      if (isNearTarget) {
        ctx.strokeStyle = "#48e27a";
        ctx.fillStyle = "rgba(72, 226, 122, 0.15)";
        ctx.shadowColor = "rgba(72, 226, 122, 0.4)";
        ctx.shadowBlur = 20;
      } else if (isTarget) {
        ctx.strokeStyle = "#ffc107";
        ctx.fillStyle = "rgba(255, 193, 7, 0.12)";
        ctx.shadowColor = "rgba(255, 193, 7, 0.22)";
        ctx.shadowBlur = 12;
      } else {
        ctx.strokeStyle = "rgba(255,255,255,0.15)";
        ctx.fillStyle = "rgba(255, 255, 255, 0.02)";
      }

      ctx.lineWidth = isTarget ? 2 : 1.5;
      ctx.setLineDash(isTarget ? [] : [6, 4]);

      ctx.beginPath();
      ctx.roundRect(x - slotWidth / 2, y - slotHeight / 2, slotWidth, slotHeight, 6);
      ctx.fill();
      ctx.stroke();

      ctx.setLineDash([]);
      ctx.shadowBlur = 0;

      ctx.restore();
    });
  }

  function drawParts(ctx) {
    repairParts.forEach(part => {
      const img = loadedImages[part.image];

      ctx.save();
      ctx.translate(part.x, part.y);

      if (img) {
        const size = getImageSize(part.imageSize);

        if (part.dragging) {
          ctx.shadowColor = "rgba(0,0,0,0.5)";
          ctx.shadowBlur = 30;
        }

        ctx.drawImage(img, -size.width / 2, -size.height / 2, size.width, size.height);

        if (part.dragging) {
          ctx.shadowBlur = 0;
          ctx.strokeStyle = "#ff1744";
          ctx.lineWidth = 3;
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.roundRect(-size.width / 2 - 6, -size.height / 2 - 6, size.width + 12, size.height + 12, 8);
          ctx.stroke();
          ctx.setLineDash([]);
        }
      } else {
        ctx.fillStyle = "#e53935";
        ctx.strokeStyle = "#ff7777";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-29, -29, 58, 58, 5);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#fff";
        ctx.font = "10px Arial";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        const text = part.name.split(" ");
        text.forEach((line, index) => {
          ctx.fillText(line, 0, (index - (text.length - 1) / 2) * 11);
        });
      }

      ctx.restore();
    });
  }

  function pointerDown(e) {
    if (!repairGameRunning || repairParts.length === 0) {
      return;
    }

    repairDragPointerId = e.pointerId;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const part = repairParts[0];
    const size = getImageSize(part.imageSize);

    const halfW = size.width / 2;
    const halfH = size.height / 2;

    if (x >= part.x - halfW && x <= part.x + halfW &&
      y >= part.y - halfH && y <= part.y + halfH) {
      repairDraggedPart = part;
      part.dragging = true;

      repairDragOffsetX = x - part.x;
      repairDragOffsetY = y - part.y;

      if (canvas.setPointerCapture) {
        canvas.setPointerCapture(e.pointerId);
      }

      e.preventDefault();
    }
  }

  function pointerMove(e) {
    if (!repairDraggedPart || !repairGameRunning) {
      return;
    }

    if (repairDragPointerId !== null && e.pointerId !== repairDragPointerId) {
      return;
    }

    const rect = canvas.getBoundingClientRect();

    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    repairDraggedPart.x = x - repairDragOffsetX;
    repairDraggedPart.y = y - repairDragOffsetY;

    e.preventDefault();
  }

  function pointerUp(e) {
    if (!repairDraggedPart) {
      return;
    }

    if (repairDragPointerId !== null && e.pointerId !== repairDragPointerId) {
      return;
    }

    const part = repairDraggedPart;
    const center = getCenter();
    const correctSlot = repairSlots.find(slot => slot.id === part.id);

    if (canvas.releasePointerCapture) {
      canvas.releasePointerCapture(e.pointerId);
    }
    repairDragPointerId = null;

    if (correctSlot) {
      const slotX = center.x + correctSlot.x;
      const slotY = center.y - correctSlot.y;

      const distance = Math.hypot(part.x - slotX, part.y - slotY);

      if (distance <= RG_SNAP_DISTANCE) {
        correctSlot.installed = true;

        const stage = PART_STAGE_MAP[part.id];
        if (stage && stage > currentCarStage) {
          currentCarStage = stage;
        }

        repairDraggedPart = null;
        part.dragging = false;
        repairParts = [];

        repairCurrentPart++;
        updatePartsCounter();

        if (repairCurrentPart >= RG_PARTS.length) {
          startPumpGame();
        } else {
          spawnPart();
        }

        return;
      }
    }

    part.dragging = false;
    repairDraggedPart = null;
  }

  function startPumpGame() {
    if (pumpActive) return;

    repairGameRunning = false;
    pumpActive = true;
    pumpValue = 0;
    lastPumpPercent = -1;
    pumpStopped = false;

    pumpContainer.style.display = "block";
    updatePumpUI();

    if (pumpInterval) {
      clearInterval(pumpInterval);
      pumpInterval = null;
    }

    pumpInterval = setInterval(() => {
      if (!pumpActive || pumpStopped) return;

      pumpValue = Math.max(0, pumpValue - pumpDecreaseRate);
      updatePumpUI();

      if (pumpValue <= 0) {
        pumpStopped = true;
      }
    }, 50);
  }

  function updatePumpUI() {
    const percent = Math.round((pumpValue / pumpMaxValue) * 100);

    if (lastPumpPercent !== percent) {
      lastPumpPercent = percent;
      pumpPercent.textContent = percent + "%";
      pumpFill.style.height = percent + "%";

      if (percent > 80) {
        pumpFill.style.background = "linear-gradient(to top, #4caf50, #8bc34a)";
      } else if (percent > 50) {
        pumpFill.style.background = "linear-gradient(to top, #ffeb3b, #ffc107)";
      } else {
        pumpFill.style.background = "linear-gradient(to top, #f44336, #ff5722)";
      }
    }

    if (percent >= 100) {
      pumpActive = false;
      if (pumpInterval) {
        clearInterval(pumpInterval);
        pumpInterval = null;
      }
      pumpContainer.style.display = "none";
      lastPumpPercent = -1;

      setTimeout(startEngineGame, 300);
    }
  }

  function startEngineGame() {
    engineActive = true;
    engineMarker = 0;
    engineDirection = 1;
    engineFailed = false;
    engineContainer.style.display = "block";
    engineContainer.style.borderColor = "#ffc107";
    engineResult.style.display = "none";
    engineResult.textContent = "";
    engineHint.textContent = "Нажми в нужный момент, чтобы остановить маркер в зелёной зоне!";
    engineHint.style.color = "#888";

    const zoneWidth = 6 + Math.random() * 6;
    engineTargetMin = 5 + Math.random() * (85 - zoneWidth);
    engineTargetMax = engineTargetMin + zoneWidth;

    if (engineZoneEl) {
      engineZoneEl.style.left = engineTargetMin + "%";
      engineZoneEl.style.right = (100 - engineTargetMax) + "%";
    }

    if (engineRafId) {
      cancelAnimationFrame(engineRafId);
      engineRafId = null;
    }

    engineRafId = requestAnimationFrame(engineLoop);
  }

  function engineLoop(timestamp) {
    if (!engineActive) {
      engineRafId = null;
      return;
    }

    engineMarker += engineDirection * engineSpeed;

    if (engineMarker >= 100) {
      engineMarker = 100;
      engineDirection = -1;
    } else if (engineMarker <= 0) {
      engineMarker = 0;
      engineDirection = 1;
    }

    if (engineMarkerEl) {
      engineMarkerEl.style.left = engineMarker + "%";
    }

    engineRafId = requestAnimationFrame(engineLoop);
  }

  function updatePartsCounter() {
    const element = document.getElementById("RG_parts_left");

    if (element) {
      element.textContent = `Деталей: ${RG_PARTS.length - repairCurrentPart}`;
    }
  }

  function startTimer() {
    repairStartTime = performance.now();

    clearInterval(repairTimerInterval);

    repairTimerInterval = setInterval(() => {
      const time = performance.now() - repairStartTime;
      const timer = document.getElementById("RG_game_timer");

      if (timer) {
        timer.textContent = formatTime(time);
      }
    }, 10);
  }

  function stopTimer() {
    clearInterval(repairTimerInterval);
    repairTimerInterval = null;

    return performance.now() - repairStartTime;
  }

  function formatTime(time) {
    const minutes = Math.floor(time / 60000);
    const seconds = Math.floor((time % 60000) / 1000);
    const milliseconds = Math.floor(time % 1000);

    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}:${String(milliseconds).padStart(3, "0")}`;
  }

  function finishGame() {
    repairGameRunning = false;
    pumpActive = false;
    pumpStopped = false;
    lastPumpPercent = -1;
    engineActive = false;
    engineFailed = false;

    if (pumpInterval) {
      clearInterval(pumpInterval);
      pumpInterval = null;
    }

    if (engineRafId) {
      cancelAnimationFrame(engineRafId);
      engineRafId = null;
    }

    if (engineFailTimer) {
      clearTimeout(engineFailTimer);
      engineFailTimer = null;
    }

    pumpContainer.style.display = "none";
    engineContainer.style.display = "none";

    const finalTime = stopTimer();
    const formattedTime = formatTime(finalTime);

    lastFormattedTime = formattedTime;

    const timer = document.getElementById("RG_game_timer");
    const result = document.getElementById("RG_result");
    const resultTime = document.getElementById("RG_result_time");

    if (timer) {
      timer.textContent = formattedTime;
    }

    if (resultTime) {
      resultTime.textContent = formattedTime;
    }

    if (result) {
      result.style.display = "block";
    }

    updateScore(formattedTime);
  }

  function updateScore(time) {
    const current = document.getElementById("RG_current_score");
    const best = document.getElementById("RG_best_score");

    if (current) {
      current.textContent = `Ваше крайнее время: ${time}`;
    }

    const currentMs = parseTime(time);
    const oldBest = best?.dataset.time ? Number(best.dataset.time) : null;

    if (best && (oldBest === null || currentMs < oldBest)) {
      best.dataset.time = currentMs;
      best.textContent = `Ваше лучшее время: ${time}`;
    }
  }

  function parseTime(time) {
    const parts = time.split(":");

    return Number(parts[0]) * 60000 +
      Number(parts[1]) * 1000 +
      Number(parts[2]);
  }

  function clearGame() {
    repairGameRunning = false;
    pumpActive = false;
    pumpStopped = false;
    lastPumpPercent = -1;
    engineActive = false;
    engineFailed = false;
    repairDragPointerId = null;

    if (repairTimerInterval) {
      clearInterval(repairTimerInterval);
      repairTimerInterval = null;
    }

    if (pumpInterval) {
      clearInterval(pumpInterval);
      pumpInterval = null;
    }

    if (engineRafId) {
      cancelAnimationFrame(engineRafId);
      engineRafId = null;
    }

    if (engineFailTimer) {
      clearTimeout(engineFailTimer);
      engineFailTimer = null;
    }

    if (repairAnimationFrame) {
      cancelAnimationFrame(repairAnimationFrame);
      repairAnimationFrame = null;
    }

    repairDraggedPart = null;
    repairParts = [];
    currentCarStage = 0;
    pumpValue = 0;
    pumpContainer.style.display = "none";
    engineContainer.style.display = "none";
  }

  let resizeTimeout = null;
  window.addEventListener("resize", () => {
    if (resizeTimeout) {
      clearTimeout(resizeTimeout);
    }
    resizeTimeout = setTimeout(() => {
      if (container.style.display !== "none") {
        const wasPumpVisible = pumpContainer.style.display === "block";
        const wasEngineVisible = engineContainer.style.display === "block";

        rebuildUI();

        if (wasPumpVisible) {
          pumpContainer.style.display = "block";
        }
        if (wasEngineVisible) {
          engineContainer.style.display = "block";
        }

        pumpFill = document.getElementById("RG_pump_fill");
        pumpPercent = document.getElementById("RG_pump_percent");
        pumpButton = document.getElementById("RG_pump_button");
        engineMarkerEl = document.getElementById("RG_engine_marker");
        engineResult = document.getElementById("RG_engine_result");
        engineHint = document.getElementById("RG_engine_hint");
        engineZoneEl = document.getElementById("RG_engine_zone");
      }
      resizeTimeout = null;
    }, 300);
  });

  window.addEventListener("resize", resizeGame);

  function resizeGame() {
    if (canvas && canvas.style.display !== "none") {
      resizeCanvas();
    }
  }
}
