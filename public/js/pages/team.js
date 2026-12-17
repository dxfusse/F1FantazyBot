import { tg, app, render, send_fetch, showToast, go } from '../script.js';

export async function TeamPage() {
  const user = tg.initDataUnsafe.user;
  app.style.backgroundImage = "url('/images/background/background3.jpg')";

  render(`
    <p class="меню-текст">Твоя команда</p>
    <div class="team_balance_div" id="balance_div">
      <img src="images/teamPage_pics/money_pic.png" class="team_pics" id="balance_pic">
      <div class="profile_subdivs">
        <p class="сабтекст">Баланс:</p>
        <p class="баланс" id="balance"></p>
      </div>
    </div>

    <p class="баланс" id="current_TC"></p>
    <p class="баланс" id="accepting_team"></p>


    <div class="team_menu-container">
      <button class="team_place-container" id="racer1_button">
        <img class="photo-team_container" id="racer1_photo" src="https://i.postimg.cc/3RZptg3w/vopros.png">
        <div class="div_razdelitel"></div>
        <div class="div-team_texts">
          <div class="team_divs">
            <img src="images/teamPage_pics/prof_pic.png" class="team_pics">
            <div class="team_subdivs">
              <p class="сабтекст">Гонщик 1:</p>
              <p class="баланс" id="racer1_name">Загрузка...</p>
            </div>
          </div>
          <div class="team_divs">
            <img src="images/teamPage_pics/cost_pic.png" class="team_pics">
            <div class="team_subdivs">
              <p class="сабтекст">Стоимость:</p>
              <p class="баланс" id="racer1_cost">Загрузка...</p>
            </div>
          </div>
          <div class="team_divs">
            <img src="images/teamPage_pics/score_pic.png" class="team_pics">
            <div class="team_subdivs">
              <p class="сабтекст">Принёс баллов:</p>
              <p class="баланс" id="racer1_score">Загрузка...</p>
            </div>
          </div>
        </div>
      </button>

      <button class="team_place-container" id="racer2_button">
        <img class="photo-team_container" id="racer2_photo" src="https://i.postimg.cc/3RZptg3w/vopros.png">
        <div class="div_razdelitel"></div>
        <div class="div-team_texts">
          <div class="team_divs">
            <img src="images/teamPage_pics/prof_pic.png" class="team_pics">
            <div class="team_subdivs">
              <p class="сабтекст">Гонщик 2:</p>
              <p class="баланс" id="racer2_name">Загрузка...</p>
            </div>
          </div>
          <div class="team_divs">
            <img src="images/teamPage_pics/cost_pic.png" class="team_pics">
            <div class="team_subdivs">
              <p class="сабтекст">Стоимость:</p>
              <p class="баланс" id="racer2_cost">Загрузка...</p>
            </div>
          </div>
          <div class="team_divs">
            <img src="images/teamPage_pics/score_pic.png" class="team_pics">
            <div class="team_subdivs">
              <p class="сабтекст">Принёс баллов:</p>
              <p class="баланс" id="racer2_score">Загрузка...</p>
            </div>
          </div>
        </div>
      </button>

      <button class="team_place-container" id="engine_button">
        <img class="photo-team_container" id="engine_photo" src="https://i.postimg.cc/3RZptg3w/vopros.png">
        <div class="div_razdelitel"></div>
        <div class="div-team_texts">
          <div class="team_divs">
            <img src="images/teamPage_pics/engine_pic.png" class="team_pics">
            <div class="team_subdivs">
              <p class="сабтекст">Двигатель:</p>
              <p class="баланс" id="engine_name">Загрузка...</p>
            </div>
          </div>
          <div class="team_divs">
            <img src="images/teamPage_pics/cost_pic.png" class="team_pics">
            <div class="team_subdivs">
              <p class="сабтекст">Стоимость:</p>
              <p class="баланс" id="engine_cost">Загрузка...</p>
            </div>
          </div>
          <div class="team_divs">
            <img src="images/teamPage_pics/score_pic.png" class="team_pics">
            <div class="team_subdivs">
              <p class="сабтекст">Принёс баллов:</p>
              <p class="баланс" id="engine_score">Загрузка...</p>
            </div>
          </div>
        </div>
      </button>

      <button class="team_place-container" id="pit_stop_button">
        <img class="photo-team_container" id="pit_stop_photo" src="https://i.postimg.cc/3RZptg3w/vopros.png">
        <div class="div_razdelitel"></div>
        <div class="div-team_texts">
          <div class="team_divs">
            <img src="images/teamPage_pics/pit_stop_pic.png" class="team_pics">
            <div class="team_subdivs">
              <p class="сабтекст">Пит Стоп:</p>
              <p class="баланс" id="pit_stop_name">Загрузка...</p>
            </div>
          </div>
          <div class="team_divs">
            <img src="images/teamPage_pics/cost_pic.png" class="team_pics">
            <div class="team_subdivs">
              <p class="сабтекст">Стоимость:</p>
              <p class="баланс" id="pit_stop_cost">Загрузка...</p>
            </div>
          </div>
          <div class="team_divs">
            <img src="images/teamPage_pics/score_pic.png" class="team_pics">
            <div class="team_subdivs">
              <p class="сабтекст">Принёс баллов:</p>
              <p class="баланс" id="pit_stop_score">Загрузка...</p>
            </div>
          </div>
        </div>
      </button>

      <button class="team_place-container" id="bridge_button">
        <img class="photo-team_container" id="bridge_photo" src="https://i.postimg.cc/3RZptg3w/vopros.png">
        <div class="div_razdelitel"></div>
        <div class="div-team_texts">
          <div class="team_divs">
            <img src="images/teamPage_pics/bridge_pic.png" class="team_pics">
            <div class="team_subdivs">
              <p class="сабтекст">Мостик:</p>
              <p class="баланс" id="bridge_name">Загрузка...</p>
            </div>
          </div>
          <div class="team_divs">
            <img src="images/teamPage_pics/cost_pic.png" class="team_pics">
            <div class="team_subdivs">
              <p class="сабтекст">Стоимость:</p>
              <p class="баланс" id="bridge_cost">Загрузка...</p>
            </div>
          </div>
          <div class="team_divs">
            <img src="images/teamPage_pics/score_pic.png" class="team_pics">
            <div class="team_subdivs">
              <p class="сабтекст">Принёс баллов:</p>
              <p class="баланс" id="bridge_score">Загрузка...</p>
            </div>
          </div>
        </div>
      </button>
    </div>


    <div class="footer-twoButtons">
      <button class="button-forFooter" id="saveTeam">Сохранить</button>
      <button class="button-forFooter" data-page="main">Назад</button>
    </div>
  `);

  document.getElementById('balance_pic').style.width = '50px';
  document.getElementById('balance_pic').style.height = '50px';
  document.getElementById('balance_pic').style.borderRadius = '20px';

  const menuButtons = document.querySelectorAll('.team_place-container');
  menuButtons.forEach((btn, index) => {
    setTimeout(() => {
      btn.classList.add('activate-menuButtons-animation');
    }, index * 70);
  });

  const res = await send_fetch('/getTeamInfo', { user: user });
  const data = res.data;

  let money = String(data.money).replace(/[^0-9]/g, '');
  if (parseInt(data.money) < 0) {
    document.getElementById('balance').innerText = "-" + money.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + " $";
  } else {
    document.getElementById('balance').innerText = money.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + " $";
  }

  const TC_div = document.getElementById('current_TC');
  if (data.team_changing) {
    let team_cost = String(data.racer1.cost + data.racer2.cost + data.engine.cost + data.bridge.cost + data.pit_stop.cost);
    TC_div.innerText = "Стоимость команды: $" + team_cost.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    document.getElementById('accepting_team').innerText = "(Команда не подтверждена)";
  } else {
    TC_div.style.opacity = 0;
    document.getElementById('accepting_team').style.opacity = 0;
  }

  document.getElementById('racer1_photo').src = data.racer1.photo;
  document.getElementById('racer1_name').innerText = data.racer1.name;
  document.getElementById('racer1_cost').innerText = (parseInt(data.racer1.cost) / 1_000_000).toFixed(1) + " Млн";
  document.getElementById('racer1_score').innerText = (data.racer1.points[data.racer1.points.length - 1]);

  document.getElementById('racer2_photo').src = data.racer2.photo;
  document.getElementById('racer2_name').innerText = data.racer2.name;
  document.getElementById('racer2_cost').innerText = (parseInt(data.racer2.cost) / 1_000_000).toFixed(1) + " Млн";
  document.getElementById('racer2_score').innerText = (data.racer2.points[data.racer2.points.length - 1]);

  document.getElementById('engine_photo').src = data.engine.photo;
  document.getElementById('engine_name').innerText = data.engine.name;
  document.getElementById('engine_cost').innerText = (parseInt(data.engine.cost) / 1_000_000).toFixed(1) + " Млн";
  document.getElementById('engine_score').innerText = (data.engine.points[data.engine.points.length - 1]);

  document.getElementById('pit_stop_photo').src = data.pit_stop.photo;
  document.getElementById('pit_stop_name').innerText = data.pit_stop.name;
  document.getElementById('pit_stop_cost').innerText = (parseInt(data.pit_stop.cost) / 1_000_000).toFixed(1) + " Млн";
  document.getElementById('pit_stop_score').innerText = (data.pit_stop.points[data.pit_stop.points.length - 1]);

  document.getElementById('bridge_photo').src = data.bridge.photo;
  document.getElementById('bridge_name').innerText = data.bridge.name;
  document.getElementById('bridge_cost').innerText = (parseInt(data.bridge.cost) / 1_000_000).toFixed(1) + " Млн";
  document.getElementById('bridge_score').innerText = (data.bridge.points[data.bridge.points.length - 1]);


  document.getElementById('racer1_button').addEventListener('click', () => {
    if (data.team_changing) {
      go('createTeam', { select: 'racer1' });
    } else {
      showToast('Вы уже подтвердили свой состав!');
    }
  });
  document.getElementById('racer2_button').addEventListener('click', () => {
    if (data.team_changing) {
      go('createTeam', { select: 'racer2' });
    } else {
      showToast('Вы уже подтвердили свой состав!');
    }
  });
  document.getElementById('engine_button').addEventListener('click', () => {
    if (data.team_changing) {
      go('createTeam', { select: 'engine' });
    } else {
      showToast('Вы уже подтвердили свой состав!');
    }
  });
  document.getElementById('pit_stop_button').addEventListener('click', () => {
    if (data.team_changing) {
      go('createTeam', { select: 'pit_stop' });
    } else {
      showToast('Вы уже подтвердили свой состав!');
    }
  });
  document.getElementById('bridge_button').addEventListener('click', () => {
    if (data.team_changing) {
      go('createTeam', { select: 'bridge' });
    } else {
      showToast('Вы уже подтвердили свой состав!');
    }
  });
  document.getElementById('saveTeam').addEventListener('click', async () => {
    if (confirm("Вы уверены, что хотите сохранить состав команды? Изменить его будет нельзя до момента заврешения трёх гонок")) {
      const res = await send_fetch('/saveTeam', { user: user });
      if (res.status == 200) {
        showToast('Вы подтвердили свой состав!', true);
      } else if (res.status == 201) {
        showToast('Вы уже подтвердили свой состав!');
      } else if (res.status == 202) {
        showToast('У вас недостаточно денег!');
      }
    }
  });
}
