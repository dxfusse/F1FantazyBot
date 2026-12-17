import { tg, app, render, send_fetch, showToast, go } from '../script.js';

export async function ClansPage() {
  const user = tg.initDataUnsafe.user;
  app.style.backgroundImage = "url('/images/background/background4.png')";

  render(`
    <p class="меню-текст">Кланы</p>

    <div class="div-top_clans">
      <div class="меню" id="container_clans">
        <div class="head-div-clans">
          <span class="head-text">Фото</span>
          <span class="head-text">Название</span>
          <span class="head-text">Участники</span>
          <span class="head-text">Баллы</span>
          <span class="head-text">Место</span>
        </div>
      </div>
      <button class="clan-top-card gold" id="1_clan">
        <img class="photo_top_clans" id="gold_photo">
        <p class="text-clanCard" id="gold_name"></p>
        <p class="text-clanCard" id="gold_membs"></p>
        <div class="top-player-score gold" id="gold_score"></div>
        <img style="width: 50px;" src="images/ratingPage_pics/1_place.png">
      </button>
      <button class="clan-top-card silver" id="2_clan">
        <img class="photo_top_clans" id="silver_photo">
        <p class="text-clanCard" id="silver_name"></p>
        <p class="text-clanCard" id="silver_membs"></p>
        <div class="top-player-score silver" id="silver_score"></div>
        <img style="width: 50px;" src="images/ratingPage_pics/2_place.png">
      </button>
      <button class="clan-top-card bronze" id="3_clan">
        <img class="photo_top_clans" id="bronze_photo">
        <p class="text-clanCard" id="bronze_name"></p>
        <p class="text-clanCard" id="bronze_membs"></p>
        <div class="top-player-score bronze" id="bronze_score"></div>
        <img style="width: 50px;" src="images/ratingPage_pics/3_place.png">
      </button>
      <div class="div-createTeam" id="container_for_clans"></div>
    </div>

    <div class="footer-twoButtons">
      <button class="button-forFooter" id="createClanBtn">Создать</button>
      <button class="button-forFooter" id="joinClan">Вступить</button>
    </div>
    <p>
    <button data-page="main" class="кнопка-меню">Назад</button>
  `);

  const res = await send_fetch('/getClansList', { user: user });
  const data = res.data;

  const main_cont = document.getElementById('container_clans');
  main_cont.style.borderRadius = '15px';
  const container = document.getElementById('container_for_clans');
  container.style.borderRadius = '15px';
  container.style.scrollbarWidth = 'none';
  container.innerHTML = '';

  document.querySelectorAll('.top-player-score').forEach(element => {
    element.style.fontSize = '16px';
  });

  if (data.clans[0]) {
    document.getElementById('gold_photo').src = data.clans[0].photo;
    document.getElementById('gold_name').textContent = data.clans[0].name;
    document.getElementById('gold_score').textContent = data.clans[0].score;
    document.getElementById('gold_membs').textContent = `${data.clans[0].members.length}/100`;
  }

  if (data.clans[1]) {
    document.getElementById('silver_photo').src = data.clans[1].photo;
    document.getElementById('silver_name').textContent = data.clans[1].name;
    document.getElementById('silver_score').textContent = data.clans[1].score;
    document.getElementById('silver_membs').textContent = `${data.clans[1].members.length}/100`;
  }

  if (data.clans[2]) {
    document.getElementById('bronze_photo').src = data.clans[2].photo;
    document.getElementById('bronze_name').textContent = data.clans[2].name;
    document.getElementById('bronze_score').textContent = data.clans[2].score;
    document.getElementById('bronze_membs').textContent = `${data.clans[2].members.length}/100`;
  }

  data.clans.slice(3).forEach((clan, index) => {
    const realPlace = index + 4;

    const btn = document.createElement('button');
    btn.className = 'button-clans';

    const img = document.createElement('img');
    img.src = clan.photo;
    img.style.width = '60px';
    img.style.borderRadius = '20px';

    const name = document.createElement('div');
    name.textContent = clan.name;
    name.className = 'text-clanCard';

    const membs = document.createElement('div');
    membs.textContent = `${clan.members.length}/100`;
    membs.className = 'text-clanCard';

    const score = document.createElement('div');
    score.textContent = clan.score;
    score.className = 'text-clanCard';

    const place = document.createElement('div');
    place.textContent = `#${realPlace}`;
    place.className = 'text-clanCard';

    btn.append(img, name, membs, score, place);

    btn.onclick = () => { go('clanView', { select: clan.name }); };

    container.appendChild(btn);
  });

  if (data.isLeader) {
    const btn_clan = document.createElement('button');
    btn_clan.className = 'кнопка-меню';
    btn_clan.id = 'clanEditing';
    btn_clan.textContent = 'Управлять кланом';

    app.appendChild(btn_clan);

    document.getElementById('clanEditing').addEventListener('click', () => {
      go('clanEditing');
    });
  }

  document.getElementById('1_clan').addEventListener('click', () => {
    go('clanView', { select: data.clans[0].name });
  });
  document.getElementById('2_clan').addEventListener('click', () => {
    go('clanView', { select: data.clans[1].name });
  });
  document.getElementById('3_clan').addEventListener('click', () => {
    go('clanView', { select: data.clans[2].name });
  });


  document.getElementById('createClanBtn').addEventListener('click', () => {
    if (!document.getElementById('div_createClan')) {
      const div = document.createElement('div');
      div.className = 'div-createClan';
      div.style.overflow = 'none';
      div.id = 'div_createClan';

      const text = document.createElement('div');
      text.className = 'меню-текст';
      text.textContent = 'Создание клана';

      const clanName = document.createElement('input');
      clanName.className = 'inputs';
      clanName.id = 'clanNameInput';
      clanName.placeholder = 'Имя клана';
      clanName.type = 'text';

      const clanPhoto = document.createElement('input');
      clanPhoto.className = 'inputs';
      clanPhoto.id = 'clanPhotoInput';
      clanPhoto.placeholder = 'Ссылка на фото клана';
      clanPhoto.type = 'text';

      const div_buttons = document.createElement('div');
      div_buttons.className = 'footer-twoButtons';

      const btn1 = document.createElement('button');
      btn1.className = 'button-forFooter';
      btn1.textContent = 'Отмена';
      btn1.id = 'btn1-back';

      const btn2 = document.createElement('button');
      btn2.className = 'button-forFooter';
      btn2.textContent = 'Создать';
      btn2.id = 'createClan';

      div_buttons.appendChild(btn1);
      div_buttons.appendChild(btn2);

      div.appendChild(text);
      div.appendChild(clanName);
      div.appendChild(clanPhoto);
      div.appendChild(div_buttons);

      app.appendChild(div);

      document.getElementById('createClan').addEventListener('click', async () => {
        const name = document.getElementById('clanNameInput').value;
        const photo = document.getElementById('clanPhotoInput').value;
        if (name != "" && photo != "") {
          const data = {
            name: name,
            photo: photo,
            user: user
          };
          const res = await send_fetch('/createClan', { user: user });
          if (res.status == 200) {
            showToast('Клан создан!', true);
            div.remove();
          } else if (res.status == 201) {
            showToast('У вас уже есть клан!');
            div.remove();
          } else if (res.status == 202) {
            showToast('Вы не можете создавать кланы!');
            div.remove();
          }
        } else {
          showToast('Заполните все поля!');
        }
      });

      document.getElementById('btn1-back').addEventListener('click', () => {
        div.remove();
      });
    }
  });
  document.getElementById('joinClan').addEventListener('click', () => {
    if (!document.getElementById('div_joinClan')) {
      const div_JC = document.createElement('div');
      div_JC.className = 'div-createClan';
      div_JC.style.overflow = 'none';
      div_JC.id = 'div_joinClan';

      const text_JC = document.createElement('div');
      text_JC.className = 'меню-текст';
      text_JC.textContent = 'Вступление в клан';

      const clanCode = document.createElement('input');
      clanCode.className = 'inputs';
      clanCode.id = 'clanInviteCode';
      clanCode.placeholder = 'Код приглашения';
      clanCode.type = 'text';

      const div_buttons_JC = document.createElement('div');
      div_buttons_JC.className = 'footer-twoButtons';

      const btn1_JC = document.createElement('button');
      btn1_JC.className = 'button-forFooter';
      btn1_JC.textContent = 'Отмена';
      btn1_JC.id = 'btn1-back';

      const btn2_JC = document.createElement('button');
      btn2_JC.className = 'button-forFooter';
      btn2_JC.textContent = 'Вступить';
      btn2_JC.id = 'joinClan_final';

      div_buttons_JC.appendChild(btn1_JC);
      div_buttons_JC.appendChild(btn2_JC);

      div_JC.appendChild(text_JC);
      div_JC.appendChild(clanCode);
      div_JC.appendChild(div_buttons_JC);

      app.appendChild(div_JC);

      document.getElementById('joinClan_final').addEventListener('click', async () => {
        const code = document.getElementById('clanInviteCode').value;

        if (code != "") {
          const send_data = {
            code: code,
            user: user
          };
          const res = await send_fetch('/joinClan', send_data);
          const data = res.data;

          if (data == 201) {
            showToast('Вы уже состоите в клане!');
            div.remove();
          } else if (data == 202) {
            showToast('Такого кода не существует!');
            div.remove();
          } else if (data == 203) {
            showToast('Вы в чёрном списке клана!');
            div.remove();
          } else if (data == 204) {
            showToast('В клане максимальное число участников!');
            div.remove();
          } else {
            showToast('Вы вступили в клан ' + data, true);
            div.remove();
          }
        }
      });

      document.getElementById('btn1-back').addEventListener('click', () => {
        div_JC.remove();
      });
    }
  });
}
