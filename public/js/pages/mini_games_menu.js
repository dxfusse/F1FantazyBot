import { tg, render, send_fetch } from '../script.js';

export async function MiniGamesMenuPage() {
  const app = document.getElementById('app');
  const user = tg.initDataUnsafe.user;
  app.style.backgroundImage = "url('/images/background/background4.png')";

  render(`
    <p class="меню-текст">Мини-Игры</p>
    <div class="меню">
      <button data-page="race_game" class="кнопка-меню">Гонки</button>
      <button data-page="repair_game" class="кнопка-меню" id="repair_game">Пит-стоп</button>
    </div>

    <button id="choose_stats" class="кнопка-меню">Рейтинг для игры: Гонки</button>

    <div class="div-top_players">
      <div class="top-player-card silver">
        <img style="width: 50px;" src="images/ratingPage_pics/2_place.png">
        <img class="photo_top_players" id="silver_photo">
        <p class="баланс" id="silver_name"></p>
        <div class="top-player-score silver" id="silver_score"></div>
      </div>
      <div class="top-player-card gold">
        <img style="width: 50px;" src="images/ratingPage_pics/1_place.png">
        <img class="photo_top_players" id="gold_photo">
        <p class="баланс" id="gold_name"></p>
        <div class="top-player-score gold" id="gold_score"></div>
      </div>
      <div class="top-player-card bronze">
        <img style="width: 50px;" src="images/ratingPage_pics/3_place.png">
        <img class="photo_top_players" id="bronze_photo">
        <p class="баланс" id="bronze_name"></p>
        <div class="top-player-score bronze" id="bronze_score"></div>
      </div>
    </div>

    <div class="search-container">
      <span class="search-icon">🔍</span>
      <input
          type="text"
          id="search_user"
          placeholder="Поиск игроков"
          class="input-search-user"
      >
    </div>

    <div class="div-userContainer-rating" id="rating_MG_raceGame">
      <div class="head-div-rating">
        <span class="head-text">Фото</span>
        <span class="head-text">Имя</span>
        <span class="head-text">Очки</span>
        <span class="head-text">Место</span>
      </div>
    </div>

    <div class="div-userInfoRating" id="place_user">
      <p class="баланс" id="user_place"></p>
      <p class="баланс" id="user_name"></p>
      <p class="баланс" id="user_score"></p>
    </div>

    <button data-page="main" class="кнопка-меню">Назад</button>
  `);

  const res = await send_fetch('/Rating_RaceGame', { user: user });
  const data = res.data;

  const res1 = await send_fetch('/Rating_RepairGame', { user: user });
  const data1 = res1.data;

  let currentGame = 'race';

  function getCurrentData() {
    if (currentGame === 'race') {
      return data;
    } else {
      return data1;
    }
  }

  const choose_game_btn = document.getElementById('choose_stats');
  choose_game_btn.addEventListener('click', () => {
    if (currentGame === 'race') {
      currentGame = 'repair';
      choose_game_btn.textContent = 'Рейтинг для игры: Пит-стоп';
    } else {
      currentGame = 'race';
      choose_game_btn.textContent = 'Рейтинг для игры: Гонки';
    }
    updateRating();
  });

  function formatScore(score) {
    if (!score || score === null || score === undefined || score === 'null') {
      return '—';
    }
    return score;
  }

  function updateRating() {
    const currentData = getCurrentData();

    const usernames = currentData.users.map(item => item.usernames);
    const first_names = currentData.users.map(item => item.first_names);
    const photos = currentData.users.map(item => item.photos);
    const scores = currentData.users.map(item => item.scores);

    function getDisplayName(index) {
      if (usernames[index]) {
        return `${first_names[index]}`;
      }
      return first_names[index] || '—';
    }

    document.getElementById('gold_photo').src = photos[0] || '';
    document.getElementById('gold_name').textContent = getDisplayName(0);
    document.getElementById('gold_score').textContent = formatScore(scores[0]);

    document.getElementById('silver_photo').src = photos[1] || '';
    document.getElementById('silver_name').textContent = getDisplayName(1);
    document.getElementById('silver_score').textContent = formatScore(scores[1]);

    document.getElementById('bronze_photo').src = photos[2] || '';
    document.getElementById('bronze_name').textContent = getDisplayName(2);
    document.getElementById('bronze_score').textContent = formatScore(scores[2]);

    const container = document.getElementById('rating_MG_raceGame');

    function renderUsers(searchText = '') {
      container.innerHTML = `
        <div class="head-div-rating">
          <span class="head-text">Фото</span>
          <span class="head-text">Имя</span>
          <span class="head-text">Очки</span>
          <span class="head-text">Место</span>
        </div>
      `;

      const filter = searchText.toLowerCase().replace('@', '');
      let displayIndex = 1;

      for (let i = 3; i < usernames.length; i++) {
        const username = (usernames[i] || '').toLowerCase();
        const firstName = (first_names[i] || '').toLowerCase();

        if (
          filter &&
          !username.includes(filter) &&
          !firstName.includes(filter)
        ) {
          continue;
        }

        const btn = document.createElement('button');
        btn.className = 'button-rating';

        const img = document.createElement('img');
        img.src = photos[i] || '';
        img.style.width = '60px';
        img.style.height = '60px';
        img.style.borderRadius = '20px';

        const fullName = document.createElement('div');
        fullName.textContent = first_names[i] || '—';
        fullName.className = 'баланс';

        const score = document.createElement('div');
        score.textContent = formatScore(scores[i]);
        score.className = 'баланс';

        const place = document.createElement('div');
        place.className = 'place-clans';

        if (scores[i] && scores[i] !== null && scores[i] !== 'null') {
          place.textContent = '#' + (i + 1);
          displayIndex++;
        } else {
          place.textContent = '—';
        }

        btn.appendChild(img);
        btn.appendChild(fullName);
        btn.appendChild(score);
        btn.appendChild(place);

        container.appendChild(btn);
      }
    }

    renderUsers();

    const searchInput = document.getElementById('search_user');
    const newSearchInput = searchInput.cloneNode(true);
    searchInput.parentNode.replaceChild(newSearchInput, searchInput);

    newSearchInput.addEventListener('input', (e) => {
      renderUsers(e.target.value);
    });

    const userIndex = usernames.indexOf(user.username);

    if (userIndex !== -1) {
      const userScore = scores[userIndex];
      const userPlace = (userScore && userScore !== null && userScore !== 'null')
        ? userIndex + 1
        : '—';

      const totalPlayers = usernames.filter((_, i) => scores[i] && scores[i] !== null && scores[i] !== 'null').length;

      document.getElementById('user_place').innerHTML = userPlace !== '—' ? `# ${userPlace}/${totalPlayers}` : '—';
      document.getElementById('user_name').innerHTML = user.username + ' (Ты)';
      document.getElementById('user_score').innerHTML = formatScore(userScore);
    } else {
      document.getElementById('user_place').innerHTML = '—';
      document.getElementById('user_name').innerHTML = 'Ты не в рейтинге';
      document.getElementById('user_score').innerHTML = '—';
    }
  }

  updateRating();
}
