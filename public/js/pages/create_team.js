import { tg, app, render, send_fetch, showToast, go } from '../script.js';

export async function CreateTeamPage(select) {
  const user = tg.initDataUnsafe.user;
  app.style.backgroundImage = "url('/images/background/background3.jpg')";

  render(`
    <p class="меню-текст" id="mainText"></p>
    <div class="team_balance_div" id="balance_div">
      <img src="images/teamPage_pics/money_pic.png" class="team_pics" id="balance_pic">
      <div class="profile_subdivs">
        <p class="сабтекст">Баланс:</p>
        <p class="баланс" id="balance_createTeam"></p>
      </div>
    </div>

    <button class="btn-sort">Сортировка по: Цене (Макс.)</button>

    <div class="div-createTeam" id="container_createTeam"></div>

    <p class="баланс" id="userChoise">Ваш выбор: Не выбрано</p>

    <div class="footer-twoButtons">
      <button class="button-forFooter" id="saveChoise">Сохранить</button>
      <button class="button-forFooter" data-page="team">Назад</button>
    </div>
  `);

  document.getElementById('balance_div').style.width = '350px';
  const container1 = document.getElementById('container_createTeam');
  if (container1) container1.scrollTop = 0;

  if (select == 'racer1') {
    document.getElementById('mainText').innerText = "Выбор первого пилота";
  }
  if (select == 'racer2') {
    document.getElementById('mainText').innerText = "Выбор второго пилота";
  }
  if (select == 'engine') {
    document.getElementById('mainText').innerText = "Выбор двигателя";
  }
  if (select == 'pit_stop') {
    document.getElementById('mainText').innerText = "Выбор команды пит-стопа";
  }
  if (select == 'bridge') {
    document.getElementById('mainText').innerText = "Выбор моста";
  }

  const send_data = {
    user: user,
    choise: select
  };

  const res = await send_fetch('/getList', send_data);
  const data = res.data;
  let currentSort = 'cost down';
  let items = [...data.base];

  let balance = data.balance;
  if (balance == undefined) {
    balance = 0;
  }

  let choise;
  let money = String(balance).replace(/[^0-9]/g, '');
  document.getElementById('balance_createTeam').innerText = '$ ' + money.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  const container = document.getElementById('container_createTeam');
  const userChoise = document.getElementById('userChoise');

  function renderList(list) {
    container.innerHTML = '';

    list.forEach((item, index) => {
      const btn = document.createElement('button');
      btn.className = 'button-createTeam';

      const img = document.createElement('img');
      img.src = item.photo;
      img.className = 'photo-createTeam';

      const maindiv = document.createElement('div');
      maindiv.className = 'div_texts-createTeam';

      const name = document.createElement('div');
      name.textContent = item.name;
      name.className = 'баланс';

      const dopdiv = document.createElement('div');
      dopdiv.className = 'div_texts-clans';

      const text_cost = document.createElement('div');
      text_cost.textContent = 'Стоимость:';
      text_cost.className = "сабтекст";

      const cost = document.createElement('div');
      cost.textContent = '$ ' + (parseInt(item.cost) / 1_000_000).toFixed(1) + " Млн";
      cost.className = 'баланс';

      dopdiv.appendChild(text_cost);
      dopdiv.appendChild(cost);

      maindiv.appendChild(name);
      maindiv.appendChild(dopdiv);

      btn.appendChild(img);
      btn.appendChild(maindiv);

      btn.onclick = () => {
        document.querySelectorAll('.button-createTeam').forEach(b => b.classList.remove('selected'));

        btn.classList.add('selected');
        choise = item.name;
        window._createTeamGlobalCost = item.cost;
        userChoise.innerText = "Ваш выбор: " + choise;
      };

      container.appendChild(btn);

      setTimeout(() => {
        btn.classList.add('activate-menuButtons-animation');
      }, index * 70);
    });
  }

  renderList(items);

  const sortBtn = document.querySelector('.btn-sort');

  sortBtn.addEventListener('click', () => {

    if (currentSort === 'cost down') {
      currentSort = 'cost up';
      sortBtn.innerText = 'Сортировка по: Цене (Макс.)';

      items.sort((a, b) =>
        parseInt(b.cost) - parseInt(a.cost)
      );

    } else if (currentSort === 'cost up') {
      currentSort = 'cost down';
      sortBtn.innerText = 'Сортировка по: Цене (Мин.)';

      items.sort((a, b) =>
        parseInt(a.cost) - parseInt(b.cost)
      );
    }

    renderList(items);
  });

  document.getElementById('saveChoise').addEventListener('click', async () => {
    const data = {
      user: user.id,
      option: select,
      name: choise
    };
    const res = await send_fetch('/selectTeamOpt', data);
    if (res.status == 200) {
      showToast('Выбор сохранён', true);
      go('team');
    } else if (res.status == 201) {
      showToast('Этот пилот уже есть в составе вашей команды!', false);
    }
  });
}
