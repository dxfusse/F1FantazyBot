import { tg, render, send_fetch, showToast, server } from '../script.js';

export async function RaceGame() {
  const user = tg.initDataUnsafe.user;

  render(`
    <p class="меню-текст" id="RG_main_text">Мини-Игра F1 Гонки</p>
    <div id="menu" class="меню">
      <p class="баланс">В этой игре вы можете набирать очки, которые вы сможете конвертировать в деньги по курсу 1 балл = 1000 $.
      Так же существует ограничение, вы можете конвертировать не более 1 млн $ за Гранд-При, но баллы можете собирать сколько угодно.
      Очки автоматически конвертируются в деньги по окончанию заезда в мини-игре</p>
      <div class="RG-divider"></div>
      <p class="баланс" id="RG_score">Ваш счёт: </p>
      <p class="баланс" id="RG_convert">Доступно к конвертации: </p>
      <button id="start_race_game" class="кнопка-меню">Старт</button>
      <button data-page="mini_games_menu" class="кнопка-меню">Назад</button>
    </div>
    <canvas id="gameCanvas"></canvas>
  `);

  const res = await send_fetch('/get_RG_data', { user: user });
  const data = res.data;
  document.getElementById("RG_score").textContent = `Ваш счёт: ${data.score}`;
  let money = String(data.toConvert * 1000).replace(/[^0-9]/g, '');
  document.getElementById("RG_convert").textContent = `Доступно к конвертации: ${data.toConvert} баллов (${money.replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} $)`;

  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");
  const menu = document.getElementById("menu");

  canvas.width = 420;
  canvas.height = 650;

  let GAME_STATE = "menu";
  let SCORE = 0;
  let GAME_SPEED = 6;
  let SPAWN_RATE = 800;

  const LANE_COUNT = 3;
  const LANE_WIDTH = canvas.width / LANE_COUNT;
  const CAR_WIDTH = LANE_WIDTH * 0.8;
  const CAR_HEIGHT = 160;

  const playerCarImage = new Image();
  playerCarImage.src = "car_player.png";

  const enemyCarImage = new Image();
  enemyCarImage.src = "car_enemy.png";

  const player = {
    x: LANE_WIDTH + (LANE_WIDTH - CAR_WIDTH) / 2,
    y: canvas.height - 180,
    width: CAR_WIDTH,
    height: CAR_HEIGHT
  };

  let enemies = [];
  document.getElementById('start_race_game').addEventListener('click', () => {
    startGame();
  });

  function startGame() {
    enemies = [];
    SCORE = 0;
    GAME_SPEED = 6;
    GAME_STATE = "playing";
    menu.style.display = "none";
    document.getElementById("RG_main_text").style.display = "none";
  }

  function gameOver() {
    const data = {
      user: user,
      score: SCORE
    };
    fetch(server + '/get_score_RG', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    })
      .then(res => {
        if (res.status == 200) {
          showToast(`Успешно сконвертированно ${SCORE} баллов`, true);
        }
      });
    GAME_STATE = "menu";
    menu.style.display = "flex";
    document.getElementById("RG_main_text").style.display = "flex";
  }

  function spawnEnemy() {
    const lane = Math.floor(Math.random() * LANE_COUNT);

    enemies.push({
      x: lane * LANE_WIDTH + (LANE_WIDTH - CAR_WIDTH) / 2,
      y: -100,
      width: CAR_WIDTH,
      height: CAR_HEIGHT,
      speed: GAME_SPEED + Math.random() * 4
    });
  }

  function drawTrack() {
    ctx.fillStyle = "#2b2b2b";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (let i = 0; i < canvas.height; i += 40) {
      ctx.fillStyle = i % 80 === 0 ? "red" : "white";
      ctx.fillRect(0, i, 10, 40);
      ctx.fillRect(canvas.width - 10, i, 10, 40);
    }

    ctx.strokeStyle = "#aaa";
    ctx.setLineDash([15, 10]);
    for (let i = 1; i < LANE_COUNT; i++) {
      ctx.beginPath();
      ctx.moveTo(i * LANE_WIDTH, 0);
      ctx.lineTo(i * LANE_WIDTH, canvas.height);
      ctx.stroke();
    }
    ctx.setLineDash([]);
  }

  function drawCar(car, isPlayer = false) {
    const img = isPlayer ? playerCarImage : enemyCarImage;

    if (img.complete) {
      ctx.drawImage(img, car.x, car.y, car.width, car.height);
    } else {
      ctx.fillStyle = isPlayer ? "lime" : "red";
      ctx.fillRect(car.x, car.y, car.width, car.height);
    }
  }

  function drawScore() {
    ctx.fillStyle = "white";
    ctx.font = "20px Arial";
    ctx.textAlign = "right";
    ctx.fillText("Счёт: " + SCORE, canvas.width - 10, 30);
  }

  function updateEnemies() {
    enemies.forEach((enemy, index) => {
      enemy.y += enemy.speed;

      if (enemy.y > canvas.height) {
        enemies.splice(index, 1);
        SCORE++;
        GAME_SPEED += 0.4;
      }

      const offset = 30;
      if (
        player.x + offset < enemy.x + enemy.width &&
        player.x + player.width - offset > enemy.x &&
        player.y + offset < enemy.y + enemy.height &&
        player.y + player.height - offset > enemy.y
      ) {
        alert(`Игра окончена! В набрали ${SCORE} баллов`);
        gameOver();
      }
    });
  }

  function drawEnemies() {
    enemies.forEach(enemy => drawCar(enemy, false));
  }

  function gameLoop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (GAME_STATE === "playing") {
      drawTrack();
      updateEnemies();
      drawCar(player, true);
      drawEnemies();
      drawScore();
    }

    requestAnimationFrame(gameLoop);
  }

  canvas.addEventListener("mousemove", (e) => {
    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    player.x = mouseX - player.width / 2;
    if (player.x < 0) player.x = 0;
    if (player.x + player.width > canvas.width) player.x = canvas.width - player.width;
  });

  canvas.addEventListener("touchmove", (e) => {
    e.preventDefault();
    const rect = canvas.getBoundingClientRect();
    const touchX = e.touches[0].clientX - rect.left;
    player.x = touchX - player.width / 2;
    if (player.x < 0) player.x = 0;
    if (player.x + player.width > canvas.width) player.x = canvas.width - player.width;
  }, { passive: false });

  setInterval(() => { if (GAME_STATE === "playing") spawnEnemy(); }, SPAWN_RATE);

  gameLoop();
}
