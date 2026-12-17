import { tg, app, render, send_fetch, showToast, go } from '../script.js';

export async function ProfilePage() {
  const user = tg.initDataUnsafe.user;
  app.style.backgroundImage = "url('/images/background/background2.jpg')";

  render(`
    <p class="меню-текст">Твой профиль</p>
    <img class="pfp" id="pfp" src="https://i.postimg.cc/3RZptg3w/вопрос.png">

    <div class="меню" id="меню1">

      <div class="profile_divs">
        <img src="images/profilePage_pics/prof_pic.png" class="prof_pics">
        <div class="profile_subdivs">
          <p class="сабтекст">Ник:</p>
          <p class="текст-меню" id="username">Загрузка...</p>
        </div>
      </div>
      <div class="divider"></div>
      <div class="profile_divs">
        <img src="images/profilePage_pics/name_pic.png" class="prof_pics">
        <div class="profile_subdivs">
          <p class="сабтекст">Имя:</p>
          <p class="текст-меню" id="name">Загрузка...</p>
        </div>
      </div>
      <div class="divider"></div>
      <div class="profile_divs">
        <img src="images/profilePage_pics/score_pic.png" class="prof_pics">
        <div class="profile_subdivs">
          <p class="сабтекст">Баллы:</p>
          <p class="текст-меню" id="score">Загрузка...</p>
        </div>
      </div>
      <div class="divider"></div>
      <div class="profile_divs">
        <img src="images/profilePage_pics/money_pic.png" class="prof_pics">
        <div class="profile_subdivs">
          <p class="сабтекст">Баланс:</p>
          <p class="текст-меню" id="money">Загрузка...</p>
        </div>
      </div>
      <div class="divider"></div>
      <div class="profile_divs">
        <img src="images/profilePage_pics/tc_pic.png" class="prof_pics">
        <div class="profile_subdivs">
          <p class="сабтекст">Стоимость команды:</p>
          <p class="текст-меню" id="team_cost">Загрузка...</p>
        </div>
      </div>
      <div class="divider"></div>
      <div class="profile_divs">
        <img src="images/profilePage_pics/clan_pic.png" class="prof_pics">
        <div class="profile_subdivs">
          <p class="сабтекст">Клан:</p>
          <p class="текст-меню" id="clan">Загрузка...</p>
        </div>
      </div>

    </div>

    <div class="меню" id="меню2">
      <div class="profile_divs">
        <img src="images/profilePage_pics/lock_pic.png" class="prof_pics" id="secure_photo">
        <div class="profile_subdivs">
          <p class="баланс" id="subtext1">Приватность профиля</p>
          <p class="сабтекст" id="subtext2">Могут ли другие пользователи просматривать ваш профиль</p>
        </div>
        <label class="switch">
          <input type="checkbox" id="profile_private">
          <span class="slider"></span>
        </label>
      </div>
    </div>

    <button class="кнопка-меню" data-page="main">Назад</button>

  `);

  document.getElementById('меню1').style.alignItems = 'flex-start';
  document.getElementById('меню1').style.width = '380px';
  document.getElementById('меню2').style.alignItems = 'flex-start';
  document.getElementById('меню2').style.width = '380px';
  document.getElementById('меню2').style.padding = '10px 20px 10px 20px';
  document.getElementById('subtext1').style.fontSize = '14px';
  document.getElementById('subtext2').style.fontSize = '12px';
  document.getElementById('secure_photo').style.width = '40px';
  document.getElementById('secure_photo').style.height = '40px';

  const res = await send_fetch('/getUserInfo', { user: user });
  const data = res.data;

  document.getElementById('name').innerText = user.first_name + ' ' + user.last_name;
  document.getElementById('username').innerText = "@" + user.username;
  document.getElementById('score').innerText = data.score;
  document.getElementById('money').innerText = (parseInt(data.money) / 1_000_000).toFixed(1) + " Млн";
  document.getElementById('team_cost').innerText = (parseInt(data.team_cost) / 1_000_000).toFixed(1) + " Млн";
  document.getElementById('pfp').src = data.photo;
  document.getElementById('profile_private').checked = data.private_profile;

  document.getElementById('profile_private').addEventListener('change', async (e) => {
    let private_text = 'открытый';
    if (data.private_profile) {
      private_text = 'закрытый';
    }
    if (confirm(`Вы действительно хотите изменить профиль на ${private_text}?`)) {
      const res = await send_fetch('/changePrivateSettings', { user: user });
      if (res.status == 200) {
        showToast('Приватность профиля успешно изменена!', true);
      }
    }
  });

  if (data.clan == null) {
    document.getElementById('clan').innerText = "Отсутствует";
  } else {
    document.getElementById('clan').innerText = data.clan;
    const btn_clan = document.createElement('button');
    btn_clan.className = 'кнопка-меню';
    btn_clan.id = 'leaveClan';
    btn_clan.textContent = 'Покинуть клан';

    app.appendChild(btn_clan);

    document.getElementById('leaveClan').addEventListener('click', async () => {
      const res = await send_fetch('/leaveClan', { user: user });
      if (res.status == 200) {
        showToast('Вы вышли из клана', true);
        go('main');
      } else if (res.status == 201) {
        showToast('Вы не можете выйти из клана, являясь его лидером!');
      }
    });
  }
}
