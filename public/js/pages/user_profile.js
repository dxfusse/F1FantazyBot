import { tg, render, send_fetch } from '../script.js';

export async function UserProfilePage(select) {
  const app = document.getElementById('app');
  const user = tg.initDataUnsafe.user;
  app.style.backgroundImage = "url('/images/background/background2.jpg')";

  render(`
    <p class="меню-текст">Профиль игрока</p>

    <div class="up_меню" id="profile_div">
      <div class="profile_divs2">
        <img class="up_photo" id="pfp" src="https://i.postimg.cc/3RZptg3w/вопрос.png">
        <div class="profile_subdivs21">
          <p class="up_name" id="fn">Загрузка...</p>
          <p class="сабтекст" id="un">Загрузка...</p>
        </div>
      </div>
      <div class="profile_divs_grid">
        <div class="statistics_div">
          <img src="images/profilePage_pics/score_pic.png" class="prof_img">
          <p class="текст1" id="score"></p>
          <p class="сабтекст2">Баллы</p>
        </div>
        <div class="statistics_div">
          <img src="images/profilePage_pics/money_pic.png" class="prof_img">
          <p class="текст1" id="money"></p>
          <p class="сабтекст2">Баланс</p>
        </div>
        <div class="statistics_div">
          <img src="images/profilePage_pics/tc_pic.png" class="prof_img">
          <p class="текст1" id="tc"></p>
          <p class="сабтекст2">Стоимость команды</p>
        </div>
        <div class="statistics_div">
          <img src="images/profilePage_pics/rating_pic.png" class="prof_img">
          <p class="текст1" id="rating"></p>
          <p class="сабтекст2">Место в рейтинге</p>
        </div>
      </div>
    </div>

    <div class="up_меню" id="clan_div">
      <p class="absolute">Клан</p>
      <img class="up_photo" id="clan_photo">
      <div class="profile_subdivs2">
        <p class="up_name" id="clan_name">Загрузка...</p>
        <div class="another_subdiv">
          <img src="images/profilePage_pics/score_pic.png" class="prof_img2">
          <p class="текст1" id="clan_score">Загрузка...</p>
        </div>
        <div class="another_subdiv">
          <img src="images/profilePage_pics/clan_pic.png" class="prof_img2">
          <p class="текст1" id="clan_membs">Загрузка...</p>
        </div>
      </div>
    </div>

    <div class="up_меню" id="team_div">
      <p class="absolute">Команда</p>
      <div class="up_меню2" id="c1">
        <img class="up_team_photo" id="r1p" src="https://i.postimg.cc/3RZptg3w/вопрос.png">
        <div class="div_razdelitel"></div>
        <img class="up_team_photo" id="r2p" src="https://i.postimg.cc/3RZptg3w/вопрос.png">
      </div>
      <div class="up_меню2" id="c2">
        <img class="up_team_photo" id="ep" src="https://i.postimg.cc/3RZptg3w/вопрос.png">
        <div class="div_razdelitel"></div>
        <img class="up_team_photo" id="psp" src="https://i.postimg.cc/3RZptg3w/вопрос.png">
      </div>
      <div class="up_меню2" id="c3">
        <img class="up_team_photo" id="bp" src="https://i.postimg.cc/3RZptg3w/вопрос.png">
      </div>
    </div>

    <button class="кнопка-меню" data-page="rating">Назад</button>
  `);

  const res = await send_fetch('/getUserProfile', { user: select.id, user_sender: user });
  const data = res.data;

  document.getElementById('fn').textContent = data.name;
  document.getElementById('un').textContent = `@${data.username}`;
  document.getElementById('pfp').src = data.photo;
  document.getElementById('score').textContent = data.score;
  document.getElementById('money').textContent = (parseInt(data.money) / 1_000_000).toFixed(1);
  document.getElementById('tc').textContent = (parseInt(data.team_cost) / 1_000_000).toFixed(1);
  document.getElementById('rating').textContent = `#${select.place + 1}`;

  const clan_div = document.getElementById('clan_div');
  clan_div.style.flexDirection = 'row';
  clan_div.style.justifyContent = 'flex-start';
  clan_div.style.padding = '40px 10px 20px 10px';

  if (data.clan == null) {
    clan_div.innerHTML = '';
    clan_div.style.justifyContent = 'center';
    const text = document.createElement('p');
    text.className = 'up_name';
    text.textContent = 'У игрока нет клана';
    clan_div.appendChild(text);
  } else {
    document.getElementById('clan_photo').src = data.clan.photo;
    document.getElementById('clan_name').textContent = data.clan.name;
    document.getElementById('clan_score').textContent = `Баллов: ${data.clan.score}`;
    document.getElementById('clan_membs').textContent = `Участников: ${data.clan.members}`;
  }

  document.getElementById('team_div').style.padding = '40px 5px 20px 5px';
  if (data.team.racer1 != null) {
    document.getElementById('r1p').src = data.team.racer1.photo;
  } else {

  } if (data.team.racer2 != null) {
    document.getElementById('r2p').src = data.team.racer2.photo;
  } else {

  } if (data.team.engine != null) {
    document.getElementById('ep').src = data.team.engine.photo;
  } else {

  } if (data.team.pit_stop != null) {
    document.getElementById('psp').src = data.team.pit_stop.photo;
  } else {

  } if (data.team.bridge != null) {
    document.getElementById('bp').src = data.team.bridge.photo;
  } else {

  }
}
