import { render, send_fetch } from '../script.js';

export async function ClanViewPage(select) {
  const app = document.getElementById('app');
  app.style.backgroundImage = "url('/images/background/background4.png')";

  render(`
    <p class="меню-текст" id="pageView-clanName">Загрузка...</p>
    <img class="pfp" id="clan_photo" src="https://i.postimg.cc/3RZptg3w/vopros.png">

    <div class="меню" id="viewClan_menu">
      <p class="баланс" id="clan_score"></p>

      <div class="divider"></div>

      <p class="баланс">Участники</p>
      <div class="search-container">
        <span class="search-icon">🔍</span>
        <input
          type="text"
          id="search_member"
          placeholder="Поиск участников"
          class="input-search-user"
        >
      </div>

      <div class="div-top_clans">
        <div class="head-div-viewClan">
          <span class="head-text">Фото</span>
          <span class="head-text">Имя</span>
          <span class="head-text">Баллы</span>
        </div>
        <div class="div-viewClan-main" id="container_clan_members"></div>
      </div>

    </div>

    <button data-page="clans" class="кнопка-меню">Назад</button>
  `);

  const res = await send_fetch('/viewClan', { clan_name: select });
  const data = res.data;

  document.getElementById('pageView-clanName').textContent = 'Клан "' + data.name + '"';
  document.getElementById('clan_photo').src = data.photo;
  document.getElementById('clan_score').textContent = 'Баллы клана: ' + data.score;

  const container = document.getElementById('container_clan_members');

  function renderMembers(searchText = '') {

    const filter = searchText.toLowerCase().replace('@', '').trim();

    let found = false;

    for (let i = 0; i < data.members.length; i++) {
      const username = (data.members[i].username || '').toLowerCase();
      const name = (data.members[i].name || '').toLowerCase();

      if (filter && !username.includes(filter) && !name.includes(filter)) {
        continue;
      }

      found = true;
      const btn = document.createElement('button');
      btn.className = 'div-viewClan';

      const img = document.createElement('img');
      img.src = data.members[i].photo;
      img.style.width = '60px';
      img.style.height = '60px';
      img.style.borderRadius = '20px';

      const usernameDiv = document.createElement('div');
      let crown = i === 0 ? ' (👑)' : '';
      usernameDiv.textContent = data.members[i].name + crown;
      usernameDiv.className = 'баланс';

      const score = document.createElement('div');
      score.textContent = data.members[i].score;
      score.className = 'баланс';

      btn.appendChild(img);
      btn.appendChild(usernameDiv);
      btn.appendChild(score);

      container.appendChild(btn);
    }

    if (!found) {
      container.innerHTML += `
        <div style="
          text-align:center;
          color:white;
          padding:20px;
          opacity:0.8;
        ">
          Участник не найден
        </div>
      `;
    }
  }

  renderMembers();

  document.getElementById('search_member').addEventListener('input', (e) => {
    renderMembers(e.target.value);
  });
}
