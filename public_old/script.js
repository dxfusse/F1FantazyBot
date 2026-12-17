const tg = window.Telegram.WebApp;
tg.ready();
tg.expand();

const server = 'https://89-104-74-4.cloudvps.regruhosting.ru';
const app = document.getElementById('app');

// Общий рендер страниц
function render(html) {
  app.innerHTML = html;
  bindEvents();
}

function getTelegramUser() {
  return window.Telegram?.WebApp?.initDataUnsafe?.user || null;
}

async function isFromTG(){
  if (typeof window.Telegram === 'undefined' ||
    typeof window.Telegram.WebApp === 'undefined') {
    return false;
  }

  const initData = window.Telegram.WebApp.initData;
  if (!initData) {
    return false;
  }

  const user = window.Telegram.WebApp.initDataUnsafe?.user;
  if (!user || !user.id) {
    return false;
  }

  try {
    const response = await fetch(server + '/verify-telegram', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        initData: initData,
        user: user
      })
    });

    if (response.status === 200) { return true }
    else { return false }

  } catch (error) {
    console.error('Ошибка при верификации:', error);
    return false;
  }
}

async function isSubscribed(user){
  const res = await fetch(server + '/checkSubscription', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ user : user })
  });

  return res.status;
}

//Загрузка перед переходом страниц
function showLoader() {
  document.getElementById('loadingOverlay').classList.remove('hidden');
}

function hideLoader() {
  document.getElementById('loadingOverlay').classList.add('hidden');
}

async function send_fetch(url, data = {}) {
  showLoader();
  try {
    const response = await fetch(server + url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });

    const text = await response.text();

    let result;
    try {
      result = JSON.parse(text);
    } catch {
      result = text;
    }

    return {
      status: response.status,
      data: result
    };

  } finally {
    hideLoader();
  }
}

//Всплывающее уведомление
function showToast(text, err = false, duration = 4000) {
  const toast = document.getElementById('toast');

  if(err){
    toast.style.border = '2px solid #00c811'
    toast.style.backgroundColor = 'rgba(23, 200, 0, 0.15)'
    toast.style.boxShadow = 'rgb(0, 185, 31)'
  }else{
    toast.style.border = '2px solid #c80000'
    toast.style.backgroundColor = 'rgba(200, 0, 0, 0.15)'
    toast.style.boxShadow = 'rgb(185, 0, 0)'
  }

  toast.innerText = text;
  toast.classList.add('show');

  setTimeout(() => {
    toast.classList.remove('show');
  }, duration);
}

//Главная страница
async function MainPage() {
  const user = tg.initDataUnsafe.user;
  app.style.backgroundImage = "url('/images/background/background1.jpg')"

  render( `
    <img src="https://i.postimg.cc/SN0jvmS6/f1_logo.png" class="f1_logo">


    <div class="меню" id="menu">
      <button data-page="profile" class="кнопка-меню">Профиль</button>
      <button data-page="team" class="кнопка-меню">Моя команда</button>
      <button data-page="clans" class="кнопка-меню">Рейтинг кланов</button>
      <button data-page="rating" class="кнопка-меню">Рейтинг игроков</button>
      <button data-page="statistic" class="кнопка-меню">Статистика</button>
      <button data-page="mini_games_menu" class="кнопка-меню">Мини-игры</button>
      <button data-page="FAQ" class="кнопка-меню">FAQ</button>
    </div>

    <button data-page="admin_panel" class="кнопка-меню" id="admin_panel">Амин-панель</button>
  `);

  document.getElementById('admin_panel').style.width = '380px'
  const adminBtn = document.getElementById('admin_panel');
  adminBtn.style.display = 'none';

  const res = await send_fetch('/checkAdmin', { user: user })
  if (res.status == 200) {
    adminBtn.style.display = 'block';
  }

  const menuButtons = document.querySelectorAll('.кнопка-меню');
  menuButtons.forEach((btn, index) => {
    setTimeout(()=>{ btn.classList.add('activate-menuButtons-animation')}, index * 70)
  })
}

//Страница профиля
async function ProfilePage() {
  const user = tg.initDataUnsafe.user;
  app.style.backgroundImage = "url('/images/background/background2.jpg')"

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

  document.getElementById('меню1').style.alignItems = 'flex-start'
  document.getElementById('меню1').style.width = '380px'
  document.getElementById('меню2').style.alignItems = 'flex-start'
  document.getElementById('меню2').style.width = '380px'
  document.getElementById('меню2').style.padding = '10px 20px 10px 20px'
  document.getElementById('subtext1').style.fontSize = '14px'
  document.getElementById('subtext2').style.fontSize = '12px'
  document.getElementById('secure_photo').style.width = '40px'
  document.getElementById('secure_photo').style.height = '40px'

  const res = await send_fetch('/getUserInfo', { user: user })
  const data = res.data

  document.getElementById('name').innerText = user.first_name + ' ' + user.last_name;
  document.getElementById('username').innerText = "@" + user.username;
  document.getElementById('score').innerText = data.score;
  document.getElementById('money').innerText = (parseInt(data.money) / 1_000_000).toFixed(1) + " Млн"
  document.getElementById('team_cost').innerText = (parseInt(data.team_cost) / 1_000_000).toFixed(1) + " Млн"
  document.getElementById('pfp').src = data.photo;
  document.getElementById('profile_private').checked = data.private_profile;

  document.getElementById('profile_private').addEventListener('change', async (e) => {
    let private_text = 'открытый'
    if(data.private_profile){
      private_text = 'закрытый'
    }
    if(confirm(`Вы действительно хотите изменить профиль на ${private_text}?`)){
      const res = await send_fetch('/changePrivateSettings', { user: user })
      if (res.status == 200) {
        showToast('Приватность профиля успешно изменена!', true)
      }
    }
  });

  if(data.clan == null){
    document.getElementById('clan').innerText = "Отсутствует"
  } else {
    document.getElementById('clan').innerText = data.clan
    const btn_clan = document.createElement('button');
    btn_clan.className = 'кнопка-меню'
    btn_clan.id = 'leaveClan'
    btn_clan.textContent = 'Покинуть клан'

    app.appendChild(btn_clan);

    document.getElementById('leaveClan').addEventListener('click', async () => {
      const res = await send_fetch('/leaveClan', { user: user })
      if(res.status == 200){
        showToast('Вы вышли из клана', true)
        go('main')
      } else if (res.status == 201) {
        showToast('Вы не можете выйти из клана, являясь его лидером!')
      }
    })
  }
}

//Страница команды
async function TeamPage() {
  const user = tg.initDataUnsafe.user;
  app.style.backgroundImage = "url('/images/background/background3.jpg')"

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

  document.getElementById('balance_pic').style.width = '50px'
  document.getElementById('balance_pic').style.height = '50px'
  document.getElementById('balance_pic').style.borderRadius = '20px'

  const menuButtons = document.querySelectorAll('.team_place-container');
  menuButtons.forEach((btn, index) => {
    setTimeout(()=>{
        btn.classList.add('activate-menuButtons-animation')
    }, index * 70)
  })

  const res = await send_fetch('/getTeamInfo', { user: user })
  const data = res.data

  let money = String(data.money).replace(/[^0-9]/g, '');
  if(parseInt(data.money) < 0){
    document.getElementById('balance').innerText = "-" + money.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + " $";
  } else {
    document.getElementById('balance').innerText = money.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + " $";
  }

  const TC_div = document.getElementById('current_TC');
  if(data.team_changing){
    let team_cost = String(data.racer1.cost + data.racer2.cost + data.engine.cost + data.bridge.cost + data.pit_stop.cost)
    TC_div.innerText = "Стоимость команды: $" + team_cost.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    document.getElementById('accepting_team').innerText = "(Команда не подтверждена)"
  } else {
    TC_div.style.opacity = 0;
    document.getElementById('accepting_team').style.opacity = 0;
  }

  document.getElementById('racer1_photo').src = data.racer1.photo
  document.getElementById('racer1_name').innerText = data.racer1.name
  document.getElementById('racer1_cost').innerText = (parseInt(data.racer1.cost) / 1_000_000).toFixed(1) + " Млн"
  document.getElementById('racer1_score').innerText = (data.racer1.points[data.racer1.points.length - 1])

  document.getElementById('racer2_photo').src = data.racer2.photo
  document.getElementById('racer2_name').innerText = data.racer2.name
  document.getElementById('racer2_cost').innerText = (parseInt(data.racer2.cost) / 1_000_000).toFixed(1) + " Млн"
  document.getElementById('racer2_score').innerText = (data.racer2.points[data.racer2.points.length - 1])

  document.getElementById('engine_photo').src = data.engine.photo
  document.getElementById('engine_name').innerText = data.engine.name
  document.getElementById('engine_cost').innerText = (parseInt(data.engine.cost) / 1_000_000).toFixed(1) + " Млн"
  document.getElementById('engine_score').innerText = (data.engine.points[data.engine.points.length - 1])

  document.getElementById('pit_stop_photo').src = data.pit_stop.photo
  document.getElementById('pit_stop_name').innerText = data.pit_stop.name
  document.getElementById('pit_stop_cost').innerText = (parseInt(data.pit_stop.cost) / 1_000_000).toFixed(1) + " Млн"
  document.getElementById('pit_stop_score').innerText = (data.pit_stop.points[data.pit_stop.points.length - 1])

  document.getElementById('bridge_photo').src = data.bridge.photo
  document.getElementById('bridge_name').innerText = data.bridge.name
  document.getElementById('bridge_cost').innerText = (parseInt(data.bridge.cost) / 1_000_000).toFixed(1) + " Млн"
  document.getElementById('bridge_score').innerText = (data.bridge.points[data.bridge.points.length - 1])


  document.getElementById('racer1_button').addEventListener('click', () => {
    if (data.team_changing){
      go('createTeam', { select: 'racer1' });
    }else {
      showToast('Вы уже подтвердили свой состав!')
    }
  })
  document.getElementById('racer2_button').addEventListener('click', () => {
    if (data.team_changing){
      go('createTeam', { select: 'racer2' });
    }else {
      showToast('Вы уже подтвердили свой состав!')
    }
  })
  document.getElementById('engine_button').addEventListener('click', () => {
    if (data.team_changing){
      go('createTeam', { select: 'engine' });
    } else {
      showToast('Вы уже подтвердили свой состав!')
    }
  })
  document.getElementById('pit_stop_button').addEventListener('click', () => {
    if (data.team_changing){
      go('createTeam', { select: 'pit_stop' });
    }else{
      showToast('Вы уже подтвердили свой состав!')
    }
  })
  document.getElementById('bridge_button').addEventListener('click', () => {
    if (data.team_changing){
      go('createTeam', { select: 'bridge' });
    }else {
      showToast('Вы уже подтвердили свой состав!')
    }
  })
  document.getElementById('saveTeam').addEventListener('click', async () => {
    if(confirm("Вы уверены, что хотите сохранить состав команды? Изменить его будет нельзя до момента заврешения трёх гонок")){
      const res = await send_fetch('/saveTeam', { user: user })
      if (res.status == 200){
        showToast('Вы подтвердили свой состав!', true)
      }else if (res.status == 201){
        showToast('Вы уже подтвердили свой состав!')
      }else if (res.status == 202){
        showToast('У вас недостаточно денег!')
      }
    }
  })
}

//Страница создания команды
async function CreateTeamPage(select){
  const user = tg.initDataUnsafe.user;
  app.style.backgroundImage = "url('/images/background/background3.jpg')"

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

  document.getElementById('balance_div').style.width = '350px'
  const container1 = document.getElementById('container_createTeam');
  if (container1) container1.scrollTop = 0;

  if (select == 'racer1'){
    document.getElementById('mainText').innerText = "Выбор первого пилота";
  }
  if (select == 'racer2'){
    document.getElementById('mainText').innerText = "Выбор второго пилота";
  }
  if (select == 'engine'){
    document.getElementById('mainText').innerText = "Выбор двигателя";
  }
  if (select == 'pit_stop'){
    document.getElementById('mainText').innerText = "Выбор команды пит-стопа";
  }
  if (select == 'bridge'){
    document.getElementById('mainText').innerText = "Выбор моста";
  }

  const send_data = {
    user : user,
    choise : select
  }

  const res = await send_fetch('/getList', send_data)
  const data = res.data;
  let currentSort = 'cost down';
  let items = [...data.base];

  let balance = data.balance;
  if(balance == undefined){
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
      text_cost.textContent = 'Стоимость:'
      text_cost.className = "сабтекст"

      const cost = document.createElement('div');
      cost.textContent = '$ ' + (parseInt(item.cost) / 1_000_000).toFixed(1) + " Млн";
      cost.className = 'баланс';

      dopdiv.appendChild(text_cost)
      dopdiv.appendChild(cost)

      maindiv.appendChild(name);
      maindiv.appendChild(dopdiv);

      btn.appendChild(img);
      btn.appendChild(maindiv);

      btn.onclick = () => {
        document.querySelectorAll('.button-createTeam').forEach(b => b.classList.remove('selected'));

        btn.classList.add('selected');
        choise = item.name;
        global_cost = item.cost;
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

    }else if (currentSort === 'cost up'){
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
      user : user.id,
      option : select,
      name : choise
    }
    const res = await send_fetch('/selectTeamOpt', data)
    if (res.status == 200){
      showToast('Выбор сохранён', true);
      go('team');
    } else if(res.status == 201){
      showToast('Этот пилот уже есть в составе вашей команды!', false);
    }
  })
}

//Страница Кланов
async function ClansPage() {
  const user = tg.initDataUnsafe.user;
  app.style.backgroundImage = "url('/images/background/background4.png')"

  render( `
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

  const res = await send_fetch('/getClansList', { user: user })
  const data = res.data

  const main_cont = document.getElementById('container_clans');
  main_cont.style.borderRadius = '15px'
  const container = document.getElementById('container_for_clans');
  container.style.borderRadius = '15px'
  container.style.scrollbarWidth = 'none'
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

    btn.append(img, name, membs, score, place );

    btn.onclick = () => { go('clanView', { select: clan.name }) };

    container.appendChild(btn);
  });

  if(data.isLeader){
    const btn_clan = document.createElement('button');
    btn_clan.className = 'кнопка-меню'
    btn_clan.id = 'clanEditing'
    btn_clan.textContent = 'Управлять кланом'

    app.appendChild(btn_clan);

    document.getElementById('clanEditing').addEventListener('click', () => {
      go('clanEditing')
    })
  }

  document.getElementById('1_clan').addEventListener('click', () => {
    go('clanView', { select: data.clans[0].name })
  })
  document.getElementById('2_clan').addEventListener('click', () => {
    go('clanView', { select: data.clans[1].name })
  })
  document.getElementById('3_clan').addEventListener('click', () => {
    go('clanView', { select: data.clans[2].name })
  })


  document.getElementById('createClanBtn').addEventListener('click', () => {
    if(!document.getElementById('div_createClan')){
      const div = document.createElement('div');
      div.className = 'div-createClan'
      div.style.overflow = 'none';
      div.id = 'div_createClan'

      const text = document.createElement('div');
      text.className = 'меню-текст';
      text.textContent = 'Создание клана'

      const clanName = document.createElement('input');
      clanName.className = 'inputs'
      clanName.id = 'clanNameInput'
      clanName.placeholder = 'Имя клана'
      clanName.type = 'text'

      const clanPhoto = document.createElement('input');
      clanPhoto.className = 'inputs'
      clanPhoto.id = 'clanPhotoInput'
      clanPhoto.placeholder =  'Ссылка на фото клана'
      clanPhoto.type = 'text'

      const div_buttons = document.createElement('div');
      div_buttons.className = 'footer-twoButtons'

      const btn1 = document.createElement('button');
      btn1.className = 'button-forFooter'
      btn1.textContent = 'Отмена'
      btn1.id = 'btn1-back'

      const btn2 = document.createElement('button');
      btn2.className = 'button-forFooter'
      btn2.textContent = 'Создать'
      btn2.id = 'createClan'

      div_buttons.appendChild(btn1)
      div_buttons.appendChild(btn2)

      div.appendChild(text)
      div.appendChild(clanName)
      div.appendChild(clanPhoto)
      div.appendChild(div_buttons)

      app.appendChild(div);

      document.getElementById('createClan').addEventListener('click', async () => {
        const name = document.getElementById('clanNameInput').value;
        const photo = document.getElementById('clanPhotoInput').value;
        if(name != "" && photo != ""){
          const data = {
            name : name,
            photo : photo,
            user : user
          }
          const res = await send_fetch('/createClan', { user: user })
          if (res.status == 200) {
            showToast('Клан создан!', true);
            div.remove();
          }else if(res.status == 201){
            showToast('У вас уже есть клан!');
            div.remove();
          }else if(res.status == 202){
            showToast('Вы не можете создавать кланы!');
            div.remove();
          }
        } else {
          showToast('Заполните все поля!')
        }
      });

      document.getElementById('btn1-back').addEventListener('click', () => {
        div.remove()
      });
    }
  });
  document.getElementById('joinClan').addEventListener('click', () => {
    if(!document.getElementById('div_joinClan')){
      const div_JC = document.createElement('div');
      div_JC.className = 'div-createClan'
      div_JC.style.overflow = 'none';
      div_JC.id = 'div_joinClan'

      const text_JC = document.createElement('div');
      text_JC.className = 'меню-текст';
      text_JC.textContent = 'Вступление в клан'

      const clanCode = document.createElement('input');
      clanCode.className = 'inputs'
      clanCode.id = 'clanInviteCode'
      clanCode.placeholder = 'Код приглашения'
      clanCode.type = 'text'

      const div_buttons_JC = document.createElement('div');
      div_buttons_JC.className = 'footer-twoButtons'

      const btn1_JC = document.createElement('button');
      btn1_JC.className = 'button-forFooter'
      btn1_JC.textContent = 'Отмена'
      btn1_JC.id = 'btn1-back'

      const btn2_JC = document.createElement('button');
      btn2_JC.className = 'button-forFooter'
      btn2_JC.textContent = 'Вступить'
      btn2_JC.id = 'joinClan_final'

      div_buttons_JC.appendChild(btn1_JC)
      div_buttons_JC.appendChild(btn2_JC)

      div_JC.appendChild(text_JC)
      div_JC.appendChild(clanCode)
      div_JC.appendChild(div_buttons_JC)

      app.appendChild(div_JC);

      document.getElementById('joinClan_final').addEventListener('click', async () => {
        const code = document.getElementById('clanInviteCode').value;

        if(code != ""){
          const send_data = {
            code : code,
            user : user
          }
          const res = await send_fetch('/joinClan', send_data)
          const data = res.data

          if (data == 201) {
            showToast('Вы уже состоите в клане!');
            div.remove();
          }else if(data == 202){
            showToast('Такого кода не существует!');
            div.remove();
          }else if(data == 203){
            showToast('Вы в чёрном списке клана!');
            div.remove();
          }else if(data == 204){
            showToast('В клане максимальное число участников!');
            div.remove();
          }else {
            showToast('Вы вступили в клан ' + data, true);
            div.remove();
          }
        }
      });

      document.getElementById('btn1-back').addEventListener('click', () => {
        div_JC.remove()
      });
    }
  });
}

//Страница обзора клана
async function ClanViewPage(select) {
  const user = tg.initDataUnsafe.user;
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

//Страница управления кланом
async function ClanEditingPage() {
  const user = tg.initDataUnsafe.user;
  app.style.backgroundImage = "url('/images/background/background4.png')"

  render( `
    <p class="меню-текст">Управление кланом</p>
    <div class="меню" id="container_clan_editing">
      <div>
        <input class="inputs" placeholder="Новое имя Клана" id="new_clan_name">
        <p style="color: white; font-size: 14px;">*оставьте пустым, если не хотите менять</p>
      </div>
      <div>
        <input class="inputs" placeholder="Ссылка на новое фото клана" id="new_clan_photo">
        <p style="color: white; font-size: 14px;">*оставьте пустым, если не хотите менять</p>
      </div>
      <button id="change_clanInfo" class="кнопка-меню">Сменитть имя/фото клана</button>
    </div>

    <div class="меню" id="container_clan_editing">
      <select class="inputs" id="choise_of_users"></select>
      <div class="footer-twoButtons">
        <button class="button-forFooter" id="kick_user">Выгнать</button>
        <button class="button-forFooter" id="ban_user">Забанить</button>
      </div>
      <p class="баланс" id="invite_code_form"></p>
      <button id="generate_code" class="кнопка-меню">Получить код приглашения</button>
      <button id="delete_clan" class="кнопка-меню">Удалить клан</button>
    </div>

    <button data-page="main" class="кнопка-меню">Назад</button>
  `);

  document.getElementById('container_clan_editing').style.textAlign = 'center'
  document.getElementById('container_clan_editing').style.maxWidth = '400px'

  const res = await send_fetch('/editClanPage', { user: user })
  const data = res.data

  if(data.invite_code != null){
    document.getElementById('invite_code_form').textContent = "Код приглашения: " + data.invite_code
  } else {
    document.getElementById('invite_code_form').textContent = "Код приглашения: Отсутсвтует"
  }
  const selectEl = document.getElementById('choise_of_users');
  const kickBtn = document.getElementById('kick_user');
  const banBtn  = document.getElementById('ban_user');
  const genCode = document.getElementById('generate_code');
  const delClan = document.getElementById('delete_clan');
  const changeCI = document.getElementById('change_clanInfo')

  selectEl.innerHTML = '';
  data.members.forEach(member => {
    const option = document.createElement('option');
    option.value = member.id;
    option.textContent = `${member.first_name} ${member.last_name} | @${member.username}`;
    option.style.color = 'black';
    selectEl.appendChild(option);
  });

  kickBtn.addEventListener('click', async () => {
    const selectedUserId = selectEl.value;
    const selectedUserName = selectEl.options[selectEl.selectedIndex].text;

    if (!selectedUserId) {
      showToast('Выберите пользователя');
      return;
    }
    if (!confirm(`Вы уверены, что хотите выгнать пользователя:\n${selectedUserName}?`)) return;
    const data = {
      user : selectedUserId,
      kick : true
    }
    const res = await send_fetch('/banKickUserFromClan', data)
    if(res.status == 200){
      showToast('Игрок успешно кикнут!', true)
    }
  });

  banBtn.addEventListener('click', async () => {
    const selectedUserId = selectEl.value;
    const selectedUserName = selectEl.options[selectEl.selectedIndex].text;

    if (!selectedUserId) {
      showToast('Выберите пользователя');
      return;
    }

    if (!confirm(`Вы уверены, что хотите забанить пользователя:\n${selectedUserName}?`)) return;
    const data = {
      user : selectedUserId,
      kick : false
    }
    const res = await send_fetch('/banKickUserFromClan', data)
    if(res.status == 200){
      showToast('Игрок успешно забанен!', true)
    }
  });

  genCode.addEventListener('click', async () => {
    const res = await send_fetch('/getInvCode', { user: user })
	  const data = res.data
    document.getElementById('invite_code_form').textContent = "Код приглашения: " + data
    showToast('Код успешно сгенерирован!', true)
    go('clanEditing')
  })

  changeCI.addEventListener('click', async () => {
    const name = document.getElementById('new_clan_name').value
    const photo = document.getElementById('new_clan_photo').value
    const data = {
      name : name,
      photo : photo,
      user : user
    }
    const res = await send_fetch('/changeClanNameOrPhoto', data)
    if(res.status == 200){
      showToast('Данные клана изменены', true)
    }
  })

  delClan.addEventListener('click', async () => {
    if(!confirm('Вы действительно хотите удалить свой клан?')) return;
      const res = await send_fetch('/delClan', { user: user })
      if(res.status == 200){
        showToast('Клан успешно удалён!', true);
        go('main');
      }
  })
}

//Страница рейтинга игроков
async function UserRatingPage() {
  const user = tg.initDataUnsafe.user;
  app.style.backgroundImage = "url('/images/background/background5.png')"

  render( `
    <p class="меню-текст">Рейтинг игроков</p>

    <div class="div-top_players">
      <button class="top-player-card silver" id="top2">
        <img style="width: 50px;" src="images/ratingPage_pics/2_place.png">
        <img class="photo_top_players" id="silver_photo">
        <p class="баланс" id="silver_name"></p>
        <div class="top-player-score silver" id="silver_score"></div>
      </button>
      <button class="top-player-card gold" id="top1">
        <img style="width: 50px;" src="images/ratingPage_pics/1_place.png">
        <img class="photo_top_players" id="gold_photo">
        <p class="баланс" id="gold_name"></p>
        <div class="top-player-score gold" id="gold_score"></div>
      </button>
      <button class="top-player-card bronze" id="top3">
        <img style="width: 50px;" src="images/ratingPage_pics/3_place.png">
        <img class="photo_top_players" id="bronze_photo">
        <p class="баланс" id="bronze_name"></p>
        <div class="top-player-score bronze" id="bronze_score"></div>
      </button>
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

    <div class="div-userContainer-rating" id="container_users">
      <div class="head-div-rating">
        <span class="head-text">Фото</span>
        <span class="head-text">Имя</span>
        <span class="head-text">Баллы</span>
        <span class="head-text">Место</span>
      </div>
    </div>

    <div class="div-userInfoRating" id="place_user">
      <p class="баланс" id="user_place"></p>
      <p class="баланс" id="user_name"></p>
      <p class="баланс" id="user_score"></p>
    </div>
    <p>
    <button data-page="main" class="кнопка-меню">Назад</button>
  `);

  const res = await send_fetch('/getUsersList', { user: user })
	const data = res.data

  const ids = data.users.map(item => item.ids);
  const usernames = data.users.map(item => item.usernames);
  const first_names = data.users.map(item => item.first_names);
  const photos = data.users.map(item => item.photos);
  const scores = data.users.map(item => item.scores);
  const pps = data.users.map(item => item.pps);

  document.getElementById('gold_photo').src = photos[0];
  document.getElementById('gold_name').textContent = first_names[0];
  document.getElementById('gold_score').textContent = scores[0];

  document.getElementById('silver_photo').src = photos[1];
  document.getElementById('silver_name').textContent = first_names[1];
  document.getElementById('silver_score').textContent = scores[1];

  document.getElementById('bronze_photo').src = photos[2];
  document.getElementById('bronze_name').textContent = first_names[2];
  document.getElementById('bronze_score').textContent = scores[2];

  document.getElementById('top1').addEventListener('click', () => {
    if(!pps[0]){
      showToast('У этого игрока закрытый профиль')
    } else {
      go('userProfile', {id: ids[0], place : 0});
    }
  })
  document.getElementById('top2').addEventListener('click', () => {
    if(!pps[1]){
      showToast('У этого игрока закрытый профиль')
    } else {
      go('userProfile', {id: ids[1], place : 1});
    }
  })
  document.getElementById('top3').addEventListener('click', () => {
    if(!pps[2]){
      showToast('У этого игрока закрытый профиль')
    } else {
      go('userProfile', {id: ids[2], place : 2});
    }
  })

  const container = document.getElementById('container_users');
  function renderUsers(searchText = '') {

    container.innerHTML = `
      <div class="head-div-rating">
        <span class="head-text">Фото</span>
        <span class="head-text">Имя</span>
        <span class="head-text">Баллы</span>
        <span class="head-text">Место</span>
      </div>
    `;

    const filter = searchText.toLowerCase().replace('@', '');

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
      img.src = photos[i];
      img.style.width = '60px';
      img.style.height = '60px';
      img.style.borderRadius = '20px';

      const fullName = document.createElement('div');
      fullName.textContent = first_names[i];
      fullName.className = 'баланс';

      const score = document.createElement('div');
      score.textContent = scores[i];
      score.className = 'баланс';

      const place = document.createElement('div');
      place.className = 'place-clans';
      place.textContent = '#' + (i + 1);

      btn.appendChild(img);
      btn.appendChild(fullName);
      btn.appendChild(score);
      btn.appendChild(place);

      btn.addEventListener('click', () => {
        if(!pps[i]){
          showToast('У этого игрока закрытый профиль')
        } else {
          go('userProfile', {id: ids[i], place : i});
        }
      });

      container.appendChild(btn);
    }
  }

  renderUsers();

  document.getElementById('search_user').addEventListener('input', (e) => {
    renderUsers(e.target.value);
  });

  const user_place = usernames.indexOf(user.username) + 1;
  document.getElementById('user_place').innerHTML = `# ${user_place}/${usernames.length}`;
  document.getElementById('user_name').innerHTML = user.username + ' (Ты)'
  document.getElementById('user_score').innerHTML = scores[user_place - 1];
}

//Сраница профиля конкретного игрока
async function UserProfilePage(select) {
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

  const res = await send_fetch('/getUserProfile', {user: select.id, user_sender : user});
  const data = res.data;

  document.getElementById('fn').textContent = data.name
  document.getElementById('un').textContent = `@${data.username}`
  document.getElementById('pfp').src = data.photo
  document.getElementById('score').textContent = data.score
  document.getElementById('money').textContent = (parseInt(data.money) / 1_000_000).toFixed(1)
  document.getElementById('tc').textContent = (parseInt(data.team_cost) / 1_000_000).toFixed(1)
  document.getElementById('rating').textContent = `#${select.place + 1}`

  const clan_div = document.getElementById('clan_div')
  clan_div.style.flexDirection = 'row'
  clan_div.style.justifyContent = 'flex-start'
  clan_div.style.padding = '40px 10px 20px 10px'

  if(data.clan == null){
    clan_div.innerHTML = '';
    clan_div.style.justifyContent = 'center'
    const text = document.createElement('p')
    text.className = 'up_name'
    text.textContent = 'У игрока нет клана'
    clan_div.appendChild(text)
  } else {
    document.getElementById('clan_photo').src = data.clan.photo
    document.getElementById('clan_name').textContent = data.clan.name
    document.getElementById('clan_score').textContent = `Баллов: ${data.clan.score}`
    document.getElementById('clan_membs').textContent = `Участников: ${data.clan.members}`
  }

  document.getElementById('team_div').style.padding = '40px 5px 20px 5px'
  if(data.team.racer1 != null){
    document.getElementById('r1p').src = data.team.racer1.photo
  } else {

  }if(data.team.racer2 != null){
    document.getElementById('r2p').src = data.team.racer2.photo
  } else {

  }if(data.team.engine != null){
    document.getElementById('ep').src = data.team.engine.photo
  } else {

  }if(data.team.pit_stop != null){
    document.getElementById('psp').src = data.team.pit_stop.photo
  } else {

  }if(data.team.bridge != null){
    document.getElementById('bp').src = data.team.bridge.photo
  } else {

  }
}

//Страница статистики
async function StatisticsPage() {
  const user = tg.initDataUnsafe.user;
  app.style.backgroundImage = "url('/images/background/background2.jpg')"

  render(`
    <p class="меню-текст">Статистика</p>

    <div class="up_меню2">
      <button class="кнопка2" id="d">Гонщики</button>
      <button class="кнопка2" id="e">Двигатели</button>
      <button class="кнопка2" id="p">Пит-стопы</button>
      <button class="кнопка2" id="b">Мостики</button>
    </div>

    <div class="up_меню2" id="cards_div"></div>

    <div class="up_меню" id="stat_div">
      <p class="absolute">История баллов</p>
      <div class="statistics-chart">
        <canvas id="scoreChart"></canvas>
      </div>
    </div>

    <div class="up_меню" id="changes_div">
      <p class="absolute">Получено баллов за Гран-при</p>
      <div class="up_меню" id="table_changes">
        <p class="up_name">Выберите участника команды для отображения истории изменений</p>
      </div>
    </div>

    <button class="кнопка-меню" data-page="main">Назад</button>

  `);

  document.getElementById('changes_div').style.padding = '40px 5px 20px 5px'
  document.getElementById('stat_div').style.padding = '40px 5px 20px 5px'
  document.getElementById('table_changes').style.background = 'none'
  const cards_div = document.getElementById('cards_div')
  cards_div.style.overflowX = 'auto'
  cards_div.style.overflowY = 'hidden'

  const categories = ['drivers', 'engines', 'pit_stops', 'bridges']
  let category = categories[0]
  let choise = 'Макс Ферстаппен'

  const ctx = document.getElementById('scoreChart').getContext('2d');
  const gradient = ctx.createLinearGradient(0, 0, 0, 350);
  gradient.addColorStop(0, 'rgba(255,140,0,0.55)');
  gradient.addColorStop(1, 'rgba(255,140,0,0.02)');
  let scoreChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels: ['Гонка 1','Гонка 2','Гонка 3','Гонка 4','Гонка 5'],
      datasets: [{
        data: [82, 115, 95, 142, 156],
        borderColor: '#ff8c00',
        backgroundColor: gradient,
        fill: true,
        tension: 0.4,
        borderWidth: 4,
        pointRadius: 7,
        pointHoverRadius: 9,
        pointBackgroundColor: '#ff8c00',
        pointBorderColor: '#ffffff',
        pointBorderWidth: 2
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {legend: { display: false }},
      scales: {
        x: {
          grid: {color: 'rgba(255,255,255,0.08)'},
          ticks: { color: '#d0d0d0', font: { size: 14} }
        },
        y: {
          beginAtZero: true,
          grid: { color: 'rgba(255,255,255,0.08)' },
          ticks: { color: '#d0d0d0' }
        }
      }
    }
  });

  async function loadChanges(category, choise) {
    const table_changes = document.getElementById('table_changes')
    table_changes.innerHTML = '';

    const res2 = await send_fetch('/getStatProfile', {category: category, element : choise, user : user});
    const changes = res2.data;

    for (let i = 0; i < changes.numbers.length; i++) {

      const maindiv = document.createElement('div');
      maindiv.className = 'profile_divs';

      const points = document.createElement('p');
      points.className = 'текст1';
      if(parseInt(changes.points[i]) > 0){
        points.textContent = `+${changes.points[i]}`
        points.style.color = '#4caf50'
      } else {
        points.textContent = changes.points[i]
        points.style.color = '#ff0000'
      }

      const events = document.createElement('p');
      events .className = 'текст1';
      events .textContent = changes.events[i]

      const numbers = document.createElement('p');
      numbers.className = 'текст1';
      numbers.textContent = `${changes.numbers[i]} раз(а)`

      maindiv.appendChild(points);
      maindiv.appendChild(events);
      maindiv.appendChild(numbers);

      const divider = document.createElement('div');
      divider.className = 'divider';

      table_changes.appendChild(maindiv);
      table_changes.appendChild(divider);
    }
  }

  async function loadCategory(category) {

    cards_div.innerHTML = '';
    const res = await send_fetch('/getStatPunkts', {category: category});
    const pos_list = res.data;

    for (let i = 0; i < pos_list.length; i++) {

      const btn = document.createElement('button');
      btn.className = 'кнопка3';

      const img = document.createElement('img');
      img.style.width = '100px';
      img.style.height = '130px';
      img.src = pos_list[i].photo;

      const name = document.createElement('p');
      name.className = 'текст1';
      name.textContent = pos_list[i].name;

      const cost = document.createElement('div');
      cost.className = 'top-player-score bronze';
      cost.style.fontSize = '14px';
      cost.textContent = (parseInt(pos_list[i].cost) / 1_000_000).toFixed(1) + ' Млн';

      const another_subdiv = document.createElement('div');
      another_subdiv.className = 'another_subdiv';

      const star = document.createElement('img');
      star.className = 'prof_img2';
      star.src = 'images/profilePage_pics/score_pic.png';

      const score = document.createElement('p');
      score.className = 'текст1';
      score.textContent = pos_list[i].points.reduce((acc, num) => acc + num, 0);

      another_subdiv.appendChild(star);
      another_subdiv.appendChild(score);

      btn.appendChild(img);
      btn.appendChild(name);
      btn.appendChild(cost);
      btn.appendChild(another_subdiv);

      cards_div.appendChild(btn);

      btn.addEventListener('click', async () => {
        document.querySelectorAll('.кнопка3').forEach(button => {
          button.classList.remove('selected');
        });
        btn.classList.add('selected');

        choise = pos_list[i].name
        updateChart(pos_list[i].points);
        await loadChanges(category, choise)

      });
    }

    const firstCard = cards_div.querySelector('.кнопка3');
    if (firstCard) {
      firstCard.classList.add('selected');
    }
  }

  function updateChart(points) {
    const labels = points.map((_, i) => `Гонка ${i + 1}`);
    scoreChart.data.labels = labels;
    scoreChart.data.datasets[0].data = points;
    scoreChart.update();
  }

  await loadCategory(category);
  await loadChanges(category, choise);

  const res6 = await send_fetch('/getStatPunkts', {category: category});
  const pos_list = res6.data;
  updateChart(pos_list[0].points)

  document.getElementById('d').addEventListener('click', async () => {
    category = categories[0]
    await loadCategory(categories[0]);
  });
  document.getElementById('e').addEventListener('click', async () => {
    category = categories[1]
    await loadCategory(categories[1]);
  });
  document.getElementById('p').addEventListener('click', async () => {
    category = categories[2]
    await loadCategory(categories[2]);
  });
  document.getElementById('b').addEventListener('click', async () => {
    category = categories[3]
    await loadCategory(categories[3]);
  });
}

//Страница FAQ
function FAQPage() {
  app.style.backgroundImage = "url('/images/background/background2.jpg')"

  render( `
    <p class="меню-текст">Ответы на вопросы</p>
    <div class="меню" id="container_clan_editing">
      <div class="faq-item">
        <div class="faq-header">
          <span>Что это за бот?</span>
          <button class="faq-toggle">▼</button>
        </div>
        <div class="faq-divider"></div>
        <div class="faq-body">
          <p>Фэнтези Ф1 - это симулятор руководителя команды, который позволит вам собрать свой собственный коллектив на ограниченные средства для соревнования с другими пользователями за призы. В рамках игры вы должны выбрать, кто из участников Формулы 1 попадет в вашу команду. Вам предстоит выбрать: пилота №1, пилота №2, командный мостик, двигатель и команду инженеров (пит-стоп). Каждый элемент команды и каждый пилот имеет собственную цену, поэтому нужно выбирать с умом!</p>
        </div>
      </div>

      <div class="faq-item">
        <div class="faq-header">
          <span>Как начисляются очки?</span>
          <button class="faq-toggle">▼</button>
        </div>
        <div class="faq-divider"></div>
        <div class="faq-body">
          <p>За действия пилотов и команд на Гран-при начисляются очки. Например - обгон, проход в Q2, победа, сход, потеря позиции и так далее. За каждое действие установлен свой коэффициент. Важно! Коэффициент может быть отрицательным, то есть за ошибку, сход и другой негативный результат - вы будете терять очки, а не зарабатывать! Поэтому важно подойти к выбору команды рассудительно. Каждый участник вашей команды (пит-стоп, пилоты, мостик и двигатель) приносит вам баллы в ваш личный рейтинг (то есть суммарные баллы с каждой позиции в вашей команде)</p>
        </div>
      </div>

      <div class="faq-item">
        <div class="faq-header">
          <span>Можно пример подсчета баллов?</span>
          <button class="faq-toggle">▼</button>
        </div>
        <div class="faq-divider"></div>
        <div class="faq-body">
          <p>Конечно, пример (коэффициенты могут отличаться от реальных):<br>
<br>
Макс Ферстаппен за Гран-При Бельгии:<br>
• выиграл квалификацию 1*3 = 3 балла<br>
• в гонке допустил ошибку, выехал за пределы трассы два раза 2*(-2) = -4 балла<br>
• совершил 3 обгона 3*1 = 3 балла<br>
• потерял две позиции 2*(-2) = -4 балла<br>
• приехал на подиум 1*8 = 8 баллов<br>
<br>
Итого: 6 баллов заработал Макс Ферстаппен за Гран-при Бельгии<br>
(По такому принципу баллы начисляются и для двигателя, командного мостика, инженеров, потом суммируются и зачисляются в статистику игроков)</p>
        </div>
      </div>

      <div class="faq-item">
        <div class="faq-header">
          <span>Могу ли я изменить свой выбор команды?</span>
          <button class="faq-toggle">▼</button>
        </div>
        <div class="faq-divider"></div>
        <div class="faq-body">
          <p>Да, однако изменения в команду можно будет вносить после каждой третьей гонки. <br>Важно! Стоимость любой персоны может изменяться, в зависимости от ее результата. Так, пилот, который провалил все три гонки, может сильно упасть в цене. Эта система относится ко всем составляющим команды</p>
        </div>
      </div>

      <div class="faq-item">
        <div class="faq-header">
          <span>Могу ли я как-то повлиять на бюджет команды?</span>
          <button class="faq-toggle">▼</button>
        </div>
        <div class="faq-divider"></div>
        <div class="faq-body">
          <p>Конечно! Бюджет для создания команды при первом заходе в бота установлен для всех одинаково – 100 Млн $. После гонок вам зачиляются деньги на баланс по курсу 1 балл = 100 тыс. $. Если в результате гонок вы заработали 12 баллов, на ваш аккаунт зачислится 12 тыс. $, если же вы приняли участие в последней гонке (т.е. подтвердили состав своей команды до начала гонки), вам дополнительно зачислятся ещё 100 млн $ после выставления результатов гонок</p>
        </div>
      </div>

      <div class="faq-item">
        <div class="faq-header">
          <span>Как работают кланы?</span>
          <button class="faq-toggle">▼</button>
        </div>
        <div class="faq-divider"></div>
        <div class="faq-body">
          <p>Создавать кланы могут только администраторы каналов по Ф1, а сами кланы – это сборные команды ваших каналов.<br>
Игроки сами выбирают к какому клану им присоединиться, но для этого им необходимо узнать код приглашения в клан, который им сообщает администратор клана.
<br>Очки каждого участника за Гран-при суммируются, и из этого выходят очки клана, что позволяет бороться с другими сообществами за призы и звание Чемпиона!</p>
        </div>
      </div>

      <div class="faq-item">
        <div class="faq-header">
          <span>У меня остались вопросы</span>
          <button class="faq-toggle">▼</button>
        </div>
        <div class="faq-divider"></div>
        <div class="faq-body">
          <p>Вы всегда можете написать нам по всем вопросам и техническим моментам, по возможности зафиксируйте проблему скриншотом или через запись экрана. Будем рады вам помочь!</p>
        </div>
      </div>

    </div>

    <button data-page="main" class="кнопка-меню">Назад</button>
  `);

  document.querySelectorAll('.faq-header').forEach(header => {
    header.addEventListener('click', () => {
      const item = header.parentElement;
      item.classList.toggle('open');
    });
  });

}

//Страница поддержки
async function supportPage(){
  const user = tg.initDataUnsafe.user;
  app.style.backgroundImage = "url('/images/background/background2.jpg')"

  render( `
    <p class="меню-текст">Поддержка</p>
    <div class="меню">
      <div class="фон-переписки" id="chat_back_user">
      </div>
      <textarea class="инпут-поддержка" id="support_input" placeholder="Какая у вас проблема?"></textarea>
      <button class="кнопка-меню" id="send_support_message">Отправить</button>
    </div>

    <button data-page="main" class="кнопка-меню">Назад</button>
  `);


  const res = await send_fetch('/getChatFromUser', {user : user})
  const data = res.data

  const container = document.getElementById('chat_back_user');
  data.history.forEach(chat => {
    const textbox = document.createElement('div');
    if(!chat.admin) {
      textbox.className = 'синее-смс';
    } else {
      textbox.className = 'серое-смс';
    }

    const text = document.createElement('div');
    text.className = 'текст-смс'
    text.innerText = chat.message

    const time = document.createElement('div');
    time.innerText = chat.time
    time.className = 'время-смс'

    textbox.appendChild(text)
    textbox.appendChild(time)
    container.appendChild(textbox);
  });

  document.getElementById('send_support_message').addEventListener('click', () => {
    const message = document.getElementById('support_input').value;
    if(message != ""){
      const data = {
        message : message,
        user : user
      }
      fetch(server + '/get_support_message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      })
      .then(res => {
        if(res.status == 200){
          showToast('Ваше сообщение получено!', true)
          go('main')
        } else if(res.status == 201){
          showToast('Админ не может писать в поддержку!')
        }else {
          showToast('Ошибка!')
        }
      })
    } else {
      showToast('Сначала напишите свой вопрос или проблему!')
    }
  })
}

//Админ-панель
async function AdminPanelMainPage(){
  const user = tg.initDataUnsafe.user;
  app.style.backgroundImage = "url('/images/background/background4.png')"

  const res = await send_fetch('/checkAdmin', { user: user })
  if (res.status != 200) {
    go('main')
  }

  render( `
    <img src="https://i.postimg.cc/SN0jvmS6/f1_logo.png" class="f1_logo">

    <div class="меню">
      <button data-page="admin_panel_results" class="кнопка-меню">Публикация результатов гонок</button>
      <button data-page="admin_panel_prices" class="кнопка-меню">Редактирование цен</button>
      <button data-page="admin_panel_clans" class="кнопка-меню">Выдача прав создания кланов</button>
      <button data-page="admin_panel_GAR" class="кнопка-меню">Выдача прав администратора</button>
      <button data-page="admin_panel_message" class="кнопка-меню">Рассылка сообщения</button>
      <button class="кнопка-меню" id="next_race_btn">Начать новую гонку</button>
      <button data-page="admin_panel_support" class="кнопка-меню">Чат поддержки</button>
      <button data-page="admin_panel_logs" class="кнопка-меню">Логи</button>
    </div>

    <button data-page="main" class="кнопка-меню">Назад</button>
  `);

  document.getElementById('next_race_btn').addEventListener('click', () => {
    if(confirm('Вы уверены, что хотите начать новую гонку?')){
      fetch(server + '/nextRace', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user: user })
      })
      .then(res => {
        if(res.status == 200){
          showToast('Новая гонка начата!', true)
        } else if (res.status == 300){
          showToast('Ты не админ')
        }
      })
    }
  })

  const menuButtons = document.querySelectorAll('.кнопка-меню');
  menuButtons.forEach((btn, index) => {
    setTimeout(()=>{
        btn.classList.add('activate-menuButtons-animation')
    }, index * 70)
  })
}

//Страница публикации результатов
async function AdminPanelResultsPage() {
  const user = tg.initDataUnsafe.user;
  app.style.backgroundImage = "url('/images/background/background4.png')"

  const res = await send_fetch('/checkAdmin', { user: user })
  if (res.status != 200) {
    go('main')
  }

  render( `
    <p class="меню-текст">Админ панель: Сохранение результатов</p>
    <div class="меню" id="container_admin_panel1">
      <div class="div-head-menu">
        <button class="кнопки-перелистывание"> < </button>
        <p id="menu_choise_text" class="текст-меню-админ-панель"></p>
        <button class="кнопки-перелистывание"> > </button>
      </div>
      <div class="меню">
        <select class="inputs" id="admin_select_1"></select>
        <img src="https://i.postimg.cc/CLydQwh1/down_Arrow.png" id="downArrow">
        <select class="inputs" id="admin_select_2"></select>
        <button class="кнопка-меню" id="save_admin_choice">Сохранить пункт</button>
      </div>
      <div class="меню" id="second_admin_menu">
        <p class="баланс" id="second_admin_menu_text">Ваши изменения</p>
        <div class="разделитель"></div>
        <div class="div-createTeam" id="div_changes_texts">
          <p class="баланс" id="admin_panel_changes">Вы ещё не внесли изменений</p>
        </div>
      </div>
    </div>

    <button class="кнопка-меню" id="save_all_editions">Сохранить Изменения</button>

    <button data-page="admin_panel" class="кнопка-меню">Назад</button>
  `);

  document.getElementById('container_admin_panel1').style.width = '380px'
  document.getElementById('second_admin_menu').style.width = '350px'
  document.getElementById('admin_panel_changes').style.fontSize = '14px'
  document.getElementById('div_changes_texts').style.width = '350px'
  document.getElementById('div_changes_texts').style.alignItems = 'center'
  document.getElementById('div_changes_texts').style.maxHeight = '100px'
  document.querySelectorAll('.inputs').forEach(element => {
    element.style.width = '300px';
  });

  const menuTexts = ['Пилоты', 'Двигатели', 'Пит-стопы', 'Мостики'];
  const fetches = ['drivers', 'engines', 'pit_stops', 'bridges']

  let currentIndex = 0;
  let editions = {
    drivers : [],
    engines : [],
    pit_stops : [],
    bridges : []
  }
  const textEl = document.getElementById('menu_choise_text');
  const prevBtn = document.querySelector('.кнопки-перелистывание:first-child');
  const nextBtn = document.querySelector('.кнопки-перелистывание:last-child');
  document.getElementById('downArrow').style.width = '60px'
  document.getElementById('downArrow').style.height = '40px'

  textEl.innerText = menuTexts[currentIndex];
  sendFetch(fetches[currentIndex])

  prevBtn.addEventListener('click', () => {
    currentIndex--;
    if (currentIndex < 0) {
      currentIndex = menuTexts.length - 1;
    }
    textEl.innerText = menuTexts[currentIndex];
    document.getElementById('admin_select_1').innerHTML = ''
    document.getElementById('admin_select_2').innerHTML = ''
    sendFetch(fetches[currentIndex])
  });

  nextBtn.addEventListener('click', () => {
    currentIndex++;
    if (currentIndex >= menuTexts.length) {
      currentIndex = 0;
    }
    textEl.innerText = menuTexts[currentIndex];
    document.getElementById('admin_select_1').innerHTML = ''
    document.getElementById('admin_select_2').innerHTML = ''
    sendFetch(fetches[currentIndex])
  });

  document.getElementById('save_all_editions').addEventListener('click', async () => {
    if(!confirm('Вы уверены, что хотите сохранить изменения?')){
      return;
    }
    const data = {
      editions : editions,
      user : user
    }
    const res = await send_fetch('/saveRaceResult', data)
    if(res.status == 200){
      showToast('Вы сохранили результаты гонок!', true)
    } else if (res.status == 201){
      showToast('Результаты гонок уже сохранены!')
    } else if (res.status == 202){
      showToast('Заполнены не все составляющие команды!')
    } else if (res.status == 203){
      showToast('Ошибка: Не заполнены все позиции гонщиков')
    } else if (res.status == 204){
      showToast('Ошибка: Не заполнены все позиции двигателей')
    } else if (res.status == 205){
      showToast('Ошибка: Не заполнены все позиции пит стопов')
    } else if (res.status == 206){
      showToast('Ошибка: Не заполнены все позиции мостиков')
    }else if (res.status == 300){
      go('main')
    }else {
      showToast('Ошибка сохранения результатов!')
    }
  })

  //Механика для сохранения результатов
  function sendFetch(choice) {
    const data = {
      choice : choice,
      user : user
    }
    fetch(server + '/getDBCoefsForAP', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    })
    .then(res => res.json())
    .then(data => {
      const select1 = document.getElementById('admin_select_1');
      const select2 = document.getElementById('admin_select_2');

      const saveBtn = document.getElementById('save_admin_choice');

      //очистка селектов
      select1.innerHTML = '';
      select2.innerHTML = '';

      //первый селект
      data.database.forEach(variant => {
        const option = document.createElement('option');
        option.value = variant;
        option.textContent = variant;
        option.style.color = 'black';
        select1.appendChild(option);
      });

      //второй селект
      data.adminTools.forEach(variant => {
        const option = document.createElement('option');
        option.value = variant;
        option.textContent = variant;
        option.style.color = 'black';
        select2.appendChild(option);
      });

      saveBtn.onclick = () => {
        const select1_val = select1.value;
        const select2_val = select2.value;

        const key = fetches[currentIndex];

        const existingEdit = editions[key].find(
          e => e.name === select1_val && e.event === select2_val
        );

        if (existingEdit) {
          existingEdit.number += 1;
        } else {
          editions[key].push({
            name: select1_val,
            event: select2_val,
            number: 1
          });
        }

        const changesEl = document.getElementById('admin_panel_changes');
        const titleEl = document.getElementById('second_admin_menu_text');

        const lines = Object.entries(editions)
          .flatMap(([key, arr]) => {
            const index = fetches.indexOf(key);
            const category = menuTexts[index];

            return arr.map(
              e => `${e.name} (${category}) - ${e.event} (x${e.number})`
            );
          });

        titleEl.textContent = 'Ваши изменения (Не сохранено!)';
        changesEl.innerHTML = lines.length
          ? lines.join('<br>')
          : 'Вы ещё не внесли изменений';
      };
    })
  }
}

//Страница выдачи/отнятия прав на создание клана
async function AdminPanelCCPage() {
  const user = tg.initDataUnsafe.user;
  app.style.backgroundImage = "url('/images/background/background4.png')"

  const res = await send_fetch('/checkAdmin', { user: user })
  if (res.status != 200) {
    go('main')
  }

  render( `
    <p class="меню-текст">Админ панель: Создание кланов</p>
    <div class="меню" id="admin_panel_CC_div">
      <p class="баланс">Введите ник игрока, которому хотите выдать права на создание клана</p>
      <input class="inputs" placeholder="Вводите ник, указанный в тг через @" id="username_forCC">
      <button class="кнопка-меню" id="giveRightBtn">Выдать права</button>
      <button class="кнопка-меню" id="cancelRightBtn">Забрать права</button>
    </div>
    1
    <button data-page="admin_panel" class="кнопка-меню">Назад</button>
  `);
  document.getElementById('admin_panel_CC_div').style.textAlign = 'center'
  fetch(server + '/getUsersCCDB', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ user : user })
  })
  .then(res => res.json())
  .then(data => {
    const inputEl = document.getElementById('username_forCC');
    const giveRightBtn = document.getElementById('giveRightBtn');
    const cancelRightBtn = document.getElementById('cancelRightBtn');

    giveRightBtn.addEventListener('click', () => {
      const username = inputEl.value.trim();

      if (!username) {
        showToast('Введите ник', false);
        return;
      }

      const index = data.username.findIndex(item => item === username)
      if(index != -1){
        const rights = data.clanCreating[index]
        if(rights){
          showToast('У игрока уже есть такие права!')
        } else {
          actionRights(username, true);
        }
      } else {
        showToast('Такого игрока не существует!')
      }
    });

    cancelRightBtn.addEventListener('click', () => {
      const username = inputEl.value.trim();

      if (!username) {
        showToast('Введите ник', false);
        return;
      }

      const index = data.username.findIndex(item => item === username)
      if(index != -1){
        const rights = data.clanCreating[index]
        if(!rights){
          showToast('У игрока и так нет таких прав!')
        } else {
          if(confirm('Вы уверены что хотите отнять права на созданик клана у игрока ' + username + '? Если у него есть клан, он будет удалён!')){
            actionRights(username, false);
          }
        }
      } else {
        showToast('Такого игрока не существует!')
      }
    });

    function actionRights(user, choise) {
      const data = {
        username: user,
        choise: choise,
        user : tg.initDataUnsafe.user
      };

      fetch(server + '/giveCCRights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      })
      .then(res => {
        if (res.status === 200) {
          showToast('Успешно!', true);
        }else if (res.status === 300){
          go('main')
        }
      });
    }
  });

}

//Страница действий с правами администратора
async function AdminPanelGAR() {
  const user = tg.initDataUnsafe.user;
  app.style.backgroundImage = "url('/images/background/background4.png')"

  const res = await send_fetch('/checkAdmin', { user: user })
  if (res.status != 200) {
    go('main')
  }

  render( `
    <p class="меню-текст">Админ панель: Выдача прав админа</p>
    <div class="меню" id="admin_panel_AR_div">
      <p class="баланс">Введите ник игрока, которому хотите выдать права администратора</p>
      <input class="inputs" placeholder="Вводите ник, указанный в тг через @ (без @)" id="username_forAR">
      <button class="кнопка-меню" id="giveARRightBtn">Выдать права</button>
      <button class="кнопка-меню" id="cancelARRightBtn">Забрать права</button>
    </div>

    <button data-page="admin_panel" class="кнопка-меню">Назад</button>
  `);
  document.getElementById('admin_panel_AR_div').style.textAlign = 'center'
  fetch(server + '/getUsersARDB', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ user : user })
  })
  .then(res => res.json())
  .then(data => {
    const inputEl = document.getElementById('username_forAR');
    const giveRightBtn = document.getElementById('giveARRightBtn');
    const cancelRightBtn = document.getElementById('cancelARRightBtn');
    alert(JSON.stringify(data))

    giveRightBtn.addEventListener('click', () => {
      const username = inputEl.value.trim();

      if (!username) {
        showToast('Введите ник', false);
        return;
      }

      const index = data.username.findIndex(item => item === username)
      if(index != -1){
        showToast('У пользователя уже есть права админа или его не существует')
      } else {
        actionRights(username, true)
      }
    });

    cancelRightBtn.addEventListener('click', () => {
      const username = inputEl.value.trim();

      if (!username) {
        showToast('Введите ник', false);
        return;
      }

      const index = data.username.findIndex(item => item === username)
      if(index != -1){
        actionRights(username, false)
      } else {
        showToast('У пользователя и так нет прав админа или его не существует')
      }
    });

    function actionRights(user, choise) {
      const data = {
        username: user,
        choise: choise,
        user : tg.initDataUnsafe.user
      };

      fetch(server + '/giveAdminRights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      })
      .then(res => {
        if (res.status === 200) {
          showToast('Успешно!', true);
        } else if (res.status === 300){
          go('main')
        }
      });
    }
  });
}

//Страница редактирования цен
async function AdminPanelPrices() {
  const user = tg.initDataUnsafe.user;
  app.style.backgroundImage = "url('/images/background/background4.png')"

  const res = await send_fetch('/checkAdmin', { user: user })
  if (res.status != 200) {
    go('main')
  }

  render( `
    <p class="меню-текст">Админ панель: Редактирование цен</p>
    <div class="меню" id="container_admin_panel1">
      <div class="div-head-menu">
        <button class="кнопки-перелистывание"> < </button>
        <p id="menu_choise_text" class="текст-меню-админ-панель"></p>
        <button class="кнопки-перелистывание"> > </button>
      </div>
      <div class="меню">
        <select class="inputs" id="admin_select_1"></select>
        <img src="https://i.postimg.cc/CLydQwh1/down_Arrow.png" id="downArrow">
        <input class="inputs" id="admin_select_2" type="number">
        <button class="кнопка-меню" id="save_admin_choice">Сохранить пункт</button>
      </div>
      <div class="меню" id="second_admin_menu">
        <p class="баланс" id="second_admin_menu_text">Ваши изменения</p>
        <div class="разделитель"></div>
        <div class="div-createTeam" id="div_changes_texts">
          <p class="баланс" id="admin_panel_changes">Вы ещё не внесли изменений</p>
        </div>
      </div>
    </div>

    <button class="кнопка-меню" id="save_all_editions">Сохранить Изменения</button>

    <button data-page="admin_panel" class="кнопка-меню">Назад</button>
  `);

  document.getElementById('container_admin_panel1').style.width = '380px'
  document.getElementById('second_admin_menu').style.width = '350px'
  document.getElementById('admin_panel_changes').style.fontSize = '14px'
  document.getElementById('div_changes_texts').style.width = '350px'
  document.getElementById('div_changes_texts').style.alignItems = 'center'
  document.getElementById('div_changes_texts').style.maxHeight = '100px'
  document.querySelectorAll('.inputs').forEach(element => {
    element.style.width = '300px';
  });

  const menuTexts = ['Пилоты', 'Двигатели', 'Пит-стопы', 'Мостики'];
  const fetches = ['drivers', 'engines', 'pit_stops', 'bridges']

  let currentIndex = 0;
  let editions = {
    drivers : [],
    engines : [],
    pit_stops : [],
    bridges : []
  }
  const textEl = document.getElementById('menu_choise_text');
  const prevBtn = document.querySelector('.кнопки-перелистывание:first-child');
  const nextBtn = document.querySelector('.кнопки-перелистывание:last-child');
  document.getElementById('downArrow').style.width = '60px'
  document.getElementById('downArrow').style.height = '40px'

  textEl.innerText = menuTexts[currentIndex];
  sendFetch(fetches[currentIndex])

  prevBtn.addEventListener('click', () => {
    currentIndex--;
    if (currentIndex < 0) {
      currentIndex = menuTexts.length - 1;
    }
    textEl.innerText = menuTexts[currentIndex];
    document.getElementById('admin_select_1').innerHTML = ''
    sendFetch(fetches[currentIndex])
  });

  nextBtn.addEventListener('click', () => {
    currentIndex++;
    if (currentIndex >= menuTexts.length) {
      currentIndex = 0;
    }
    textEl.innerText = menuTexts[currentIndex];
    document.getElementById('admin_select_1').innerHTML = ''
    sendFetch(fetches[currentIndex])
  });

  document.getElementById('save_all_editions').addEventListener('click', () => {
    if(!confirm('Вы уверены, что хотите сохранить изменения?')){
      return;
    }
    const data = {
      editions : editions,
      user : user
    }
    fetch(server + '/saveNewPrices', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    })
    .then(res => {
      if(res.status == 200){
        showToast('Вы сохранили новые цены!', true)
      } else if(res.status == 300){
        go('main')
      } else {
        showToast('Ошибка!', false)
      }
    })
  })

  //Механика для сохранения результатов
  function sendFetch(choice) {
    const data = {
      choice : choice,
      user : user
    }
    fetch(server + '/getDBPrices', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    })
    .then(res => res.json())
    .then(data => {
      const select1 = document.getElementById('admin_select_1');
      const priceInput = document.getElementById('admin_select_2');
      const saveBtn = document.getElementById('save_admin_choice');

      select1.innerHTML = '';

      // Заполняем select
      data.database.forEach((name, index) => {
        const option = document.createElement('option');
        option.value = name;
        option.textContent = name;
        option.style.color = 'black';
        option.dataset.price = data.price[index];
        select1.appendChild(option);
      });

      // Цена первого элемента по умолчанию
      if (select1.options.length > 0) {
        priceInput.value = select1.options[0].dataset.price;
      }

      // При смене пункта → меняем цену
      select1.onchange = () => {
        const selected = select1.options[select1.selectedIndex];
        priceInput.value = selected.dataset.price;
      };

      // Сохранение изменения
      saveBtn.onclick = () => {
        const name = select1.value;
        const cost = Number(priceInput.value);
        const key = fetches[currentIndex];

        const existing = editions[key].find(e => e.name === name);

        if (existing) {
          existing.cost = cost;
        } else {
          editions[key].push({ name, cost });
        }

        const changesEl = document.getElementById('admin_panel_changes');
        const titleEl = document.getElementById('second_admin_menu_text');

        const lines = Object.entries(editions)
          .flatMap(([key, arr]) => {
            const index = fetches.indexOf(key);
            const category = menuTexts[index];

            return arr.map(
              e => `${e.name} (${category}) — $${e.cost}`
            );
          });

        titleEl.textContent = 'Ваши изменения (Не сохранено!)';
        changesEl.innerHTML = lines.length
          ? lines.join('<br>')
          : 'Вы ещё не внесли изменений';
      };
    });
  }

}

//Страница отправки кастомного сообщения
async function AdminPanelCM() {
  const user = tg.initDataUnsafe.user;
  app.style.backgroundImage = "url('/images/background/background4.png')"

  const res = await send_fetch('/checkAdmin', { user: user })
  if (res.status != 200) {
    go('main')
  }

  render( `
    <p class="меню-текст">Админ панель: Рассылка сообщения</p>
    <div class="меню">
      <p class="баланс">Введите сообщение для рассылки</p>
      <textarea class="big-textarea" id="bigInput" rows="10" cols="50"></textarea>
      <button class="кнопка-меню" id="sendCM_fromadmin">Отправить</button>
    </div>

    <button data-page="admin_panel" class="кнопка-меню">Назад</button>
  `);

  document.getElementById('sendCM_fromadmin').addEventListener('click', () => {
    const text = document.getElementById('bigInput').value;
    if (text == ""){
      showToast('Нельзя разослать пустое сообщение!')
    } else{
      const data = {
        message : text,
        user : user
      }
      fetch(server + '/sendmsg_fromadmin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      })
      .then(res => {
        if(res.status == 200){
          showToast('Сообщение разослано!', true)
        } else {
          showToast('Ошибка!')
        }
      })
    }
  })
}

//Страница просмотра логов
async function AdminPanelLogs() {
  const user = tg.initDataUnsafe.user;
  app.style.backgroundImage = "url('/images/background/background2.jpg')"

  const res7 = await send_fetch('/checkAdmin', { user: user })
  if (res7.status != 200) {
    go('main')
  }

  render( `
    <p class="меню-текст">Логи</p>
    <div class="меню" id="menu">
      <div class="profile_subdivs2">
        <select class="inputs" id="year_select"></select>
        <select class="inputs" id="month_select"></select>
        <select class="inputs" id="day_select"></select>
      </div>
      <div class="фон-переписки" id="logs_div">
      <p id="logs_text"></p>
      </div>
    </div>

    <button data-page="admin_panel" class="кнопка-меню">Назад</button>
  `);

  document.querySelectorAll('.inputs').forEach(select => {
    select.style.color = 'black';
  });

  const res = await send_fetch('/getLogsDates', {user : user})
  const data = res.data

  const yearSelect = document.getElementById('year_select');
  const monthSelect = document.getElementById('month_select');
  const daySelect = document.getElementById('day_select');
  const logsText = document.getElementById('logs_text');

  data.lvl1.forEach(year => {
      yearSelect.add(new Option(year, year));
  });

  function fillMonths() {
      monthSelect.innerHTML = '';
      daySelect.innerHTML = '';

      const months = data.lvl2.find(item => item.parent === yearSelect.value);
      if (!months) return;

      months.folders.forEach(month => {
        monthSelect.add(new Option(month, month));
      });
      fillDays();
  }

  function fillDays() {
    daySelect.innerHTML = '';

    const days = data.lvl3.find(item => item.parent === monthSelect.value);
    if (!days) return;

    days.documents.forEach(day => {
      daySelect.add(new Option(day, day));
    });
  }

  async function loadLog() {
    if (!daySelect.value) {
      logsText.innerHTML = '';
      return;
    }

    const res = await send_fetch('/getLogText', {
      user : user,
      year: yearSelect.value,
      month: monthSelect.value,
      day: daySelect.value
    });

    let text = res.data;
    text = text.replace(/\[/g, '<br>[');
    if (text.startsWith('<br>')) {
      text = text.substring(4);
    }

    logsText.innerHTML = text;
  }

  yearSelect.addEventListener('change', async () => {
    fillMonths();
    await loadLog();
  });

  monthSelect.addEventListener('change', async () => {
    fillDays();
    await loadLog();
  });

  daySelect.addEventListener('change', loadLog);

  fillMonths();
  loadLog();
}

//Страница чатов поддержки
async function AdminPanelSupport(){
  const user = tg.initDataUnsafe.user;
  app.style.backgroundImage = "url('/images/background/background2.jpg')"

  const res = await send_fetch('/checkAdmin', { user: user })
  if (res.status != 200) {
    go('main')
  }

  render( `
    <p class="меню-текст">Чаты поддержки</p>
    <div class="меню" id="chats"></div>

    <button data-page="main" class="кнопка-меню">Назад</button>
  `);

  const res2 = await send_fetch('/getChatsList', { user: user })
  const data = res2.data

  const main_cont = document.getElementById('chats');

  data.forEach(chat => {
    const btn = document.createElement('button');
    btn.className = 'чаты';

    const img = document.createElement('img');
    img.src = chat.photo;
    img.style.width = '70px';
    img.style.height = '70px';
    img.style.borderRadius = '20px';

    const name = document.createElement('div');
    name.textContent = chat.username;
    name.className = 'баланс';

    btn.append(img, name);

    btn.onclick = () => {
      go('chat_support', { select: chat.id });
    };

    main_cont.appendChild(btn);
  });
}

//Страница конкретного чата
async function ChatPage(select) {
  const user = tg.initDataUnsafe.user;
  app.style.backgroundImage = "url('/images/background/background2.jpg')"

  const res = await send_fetch('/checkAdmin', { user: user })
  if (res.status != 200) {
    go('main')
  }

  render( `
    <p class="меню-текст" id="Chat_main_text">Поддержка</p>
    <div class="меню">
      <div class="фон-переписки" id="chat_back">
      </div>
      <textarea class="инпут-поддержка" id="support_input" placeholder="Ответить пользователю"></textarea>
      <button class="кнопка-меню" id="send_support_message1">Отправить</button>
    </div>

    <button data-page="admin_panel" class="кнопка-меню">Назад</button>
  `);

  const data1 = {
    user : user,
    polzovatel : select
  }
  const res2 = await send_fetch('/getChatFromAdmin', data1)
  const data = res2.data

  document.getElementById('Chat_main_text').innerText = `Чат с ${data.username}`

  const container = document.getElementById('chat_back');
  data.history.forEach(chat => {
    const textbox = document.createElement('div');
    if(chat.admin) {
      textbox.className = 'синее-смс';
    } else {
      textbox.className = 'серое-смс';
    }

    const text = document.createElement('div');
    text.className = 'текст-смс'
    text.innerText = chat.message

    const time = document.createElement('div');
    time.innerText = chat.time
    time.className = 'время-смс'

    textbox.appendChild(text)
    textbox.appendChild(time)
    container.appendChild(textbox);
  });

  document.getElementById('send_support_message1').addEventListener('click', () => {
    const message = document.getElementById('support_input').value;
    if(message != ""){
      const data2 = {
        message : message,
        to_user : data.id,
        from_admin : user
      }
      fetch(server + '/send_support_message_from_admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data2)
      })
      .then(res => {
        if(res.status == 200){
          showToast('Сообщение отправлено!', true)
          go('admin_panel')
        } else {
          showToast('Ошибка!')
        }
      })
    } else {
      showToast('Сначала напиши сообщение!')
    }
  })
}

//Страница мини-игр
async function MiniGamesMenuPage() {
  const user = tg.initDataUnsafe.user;
  app.style.backgroundImage = "url('/images/background/background4.png')"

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

  //получение таблицы для гонок
  const res = await send_fetch('/Rating_RaceGame', { user: user })
  const data = res.data

  //получение таблицы для пит-стопа
  const res1 = await send_fetch('/Rating_RepairGame', { user: user })
  const data1 = res1.data

  // Текущий выбранный рейтинг
  let currentGame = 'race'

  function getCurrentData() {
    if (currentGame === 'race') {
      return data
    } else {
      return data1
    }
  }

  const choose_game_btn = document.getElementById('choose_stats')
  choose_game_btn.addEventListener('click', () => {
    if (currentGame === 'race') {
      currentGame = 'repair'
      choose_game_btn.textContent = 'Рейтинг для игры: Пит-стоп'
    } else {
      currentGame = 'race'
      choose_game_btn.textContent = 'Рейтинг для игры: Гонки'
    }
    updateRating()
  });

  function formatScore(score) {
    if (!score || score === null || score === undefined || score === 'null') {
      return '—';
    }
    return score;
  }

  function updateRating() {
    const currentData = getCurrentData()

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

    // Обновляем топ-3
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

      // Начинаем с i = 3 (пропускаем первые 3 места)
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

    // Обновляем поиск
    const searchInput = document.getElementById('search_user');
    const newSearchInput = searchInput.cloneNode(true);
    searchInput.parentNode.replaceChild(newSearchInput, searchInput);

    newSearchInput.addEventListener('input', (e) => {
      renderUsers(e.target.value);
    });

    // Обновляем информацию о пользователе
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

  updateRating()
}

//Мини-игра гонки
async function RaceGame(){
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

  const res = await send_fetch('/get_RG_data', { user: user })
	const data = res.data
  document.getElementById("RG_score").textContent = `Ваш счёт: ${data.score}`
  let money = String(data.toConvert * 1000).replace(/[^0-9]/g, '');
  document.getElementById("RG_convert").textContent = `Доступно к конвертации: ${data.toConvert} баллов (${money.replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} $)`

  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");
  const menu = document.getElementById("menu");

  canvas.width = 420;
  canvas.height = 650;

  // ===== ГЛОБАЛЬНЫЕ =====
  let GAME_STATE = "menu";
  let SCORE = 0;
  let GAME_SPEED = 6;
  let SPAWN_RATE = 800;

  const LANE_COUNT = 3;
  const LANE_WIDTH = canvas.width / LANE_COUNT;
  const CAR_WIDTH = LANE_WIDTH * 0.8;
  const CAR_HEIGHT = 160;

  // ===== СПРАЙТЫ =====
  const playerCarImage = new Image();
  playerCarImage.src = "car_player.png";

  const enemyCarImage = new Image();
  enemyCarImage.src = "car_enemy.png";

  // ===== ИГРОК =====
  const player = {
    x: LANE_WIDTH + (LANE_WIDTH - CAR_WIDTH) / 2,
    y: canvas.height - 180,
    width: CAR_WIDTH,
    height: CAR_HEIGHT
  };

  let enemies = [];
  document.getElementById('start_race_game').addEventListener('click', () => {
    startGame();
  })

  // ===== СТАРТ / КОНЕЦ =====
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
      user : user,
      score : SCORE
    }
    fetch(server + '/get_score_RG', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    })
    .then(res => {
      if(res.status == 200){
        showToast(`Успешно сконвертированно ${SCORE} баллов`, true)
      }
    })
    GAME_STATE = "menu";
    menu.style.display = "flex";
    document.getElementById("RG_main_text").style.display = "flex";
  }

  // ===== СПАВН =====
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

  // ===== ТРАССА =====
  function drawTrack() {
    ctx.fillStyle = "#2b2b2b";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // бордюры
    for (let i = 0; i < canvas.height; i += 40) {
      ctx.fillStyle = i % 80 === 0 ? "red" : "white";
      ctx.fillRect(0, i, 10, 40);
      ctx.fillRect(canvas.width - 10, i, 10, 40);
    }

    // линии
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

  // ===== РИСОВКА МАШИНЫ =====
  function drawCar(car, isPlayer = false) {
    const img = isPlayer ? playerCarImage : enemyCarImage;

    if (img.complete) {
      ctx.drawImage(img, car.x, car.y, car.width, car.height);
    } else {
      ctx.fillStyle = isPlayer ? "lime" : "red";
      ctx.fillRect(car.x, car.y, car.width, car.height);
    }
  }

  // ===== UI =====
  function drawScore() {
    ctx.fillStyle = "white";
    ctx.font = "20px Arial";
    ctx.textAlign = "right";
    ctx.fillText("Счёт: " + SCORE, canvas.width - 10, 30);
  }

  // ===== ЛОГИКА =====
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
        alert(`Игра окончена! В набрали ${SCORE} баллов`)
        gameOver();
      }
    });
  }

  function drawEnemies() {
    enemies.forEach(enemy => drawCar(enemy, false));
  }

  // ===== ЦИКЛ =====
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

  // ===== УПРАВЛЕНИЕ ПК =====
  canvas.addEventListener("mousemove", (e) => {
    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    player.x = mouseX - player.width / 2;
    if (player.x < 0) player.x = 0;
    if (player.x + player.width > canvas.width) player.x = canvas.width - player.width;
  });

  // ===== УПРАВЛЕНИЕ Мобильное =====
  canvas.addEventListener("touchmove", (e) => {
    e.preventDefault(); // чтобы не скроллилось
    const rect = canvas.getBoundingClientRect();
    const touchX = e.touches[0].clientX - rect.left;
    player.x = touchX - player.width / 2;
    if (player.x < 0) player.x = 0;
    if (player.x + player.width > canvas.width) player.x = canvas.width - player.width;
  }, { passive: false });

// ===== СПАВН =====
setInterval(() => { if (GAME_STATE === "playing") spawnEnemy(); }, SPAWN_RATE);

  // ===== СТАРТ =====
  gameLoop();
}

//Мини-игра пит-стоп
async function RepairGame() {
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

  // =====================================================
  // CREATE PUMP UI
  // =====================================================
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

  // =====================================================
  // CREATE ENGINE UI
  // =====================================================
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

  // Создаём элементы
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

  // =====================================================
  // REBUILD UI
  // =====================================================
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

  // =====================================================
  // PUMP EVENTS
  // =====================================================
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

  // =====================================================
  // ENGINE TRACK CLICK
  // =====================================================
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

  const res = await send_fetch('/get_time_repairGame', { user: user })
  const time_data = res.data
  document.getElementById("RG_current_score").textContent = `Ваше крайнее время: ${time_data.lastScore || '—'}`
  document.getElementById("RG_best_score").textContent = `Ваше лучшее время: ${time_data.bestScore || '—'}`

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
        }
        const res = await send_fetch('/update_time_repairGame', data)
        if(res.status == 200){
          showToast('Время прохождения записано!', true)
        }
      } catch (error) {
        showToast(`Ошибка фиксирования результата: ${error}`,)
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

  // =====================================================
  // LOAD IMAGES
  // =====================================================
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
      imagesLoaded = true;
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
          imagesLoaded = true;
          callback();
        }
      };

      img.onerror = () => {
        console.warn(`Не удалось загрузить изображение: ${fullPath}`);
        loaded++;
        if (loaded === total) {
          imagesLoaded = true;
          callback();
        }
      };

      img.src = fullPath;
    });
  }

  function getImageSize(key) {
    return IMAGE_SIZES[key] || { width: 58, height: 58 };
  }

  // =====================================================
  // START GAME
  // =====================================================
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
      ctx.drawImage(img, -size.width/2, -size.height/2, size.width, size.height);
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
      ctx.roundRect(x - slotWidth/2, y - slotHeight/2, slotWidth, slotHeight, 6);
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

        ctx.drawImage(img, -size.width/2, -size.height/2, size.width, size.height);

        if (part.dragging) {
          ctx.shadowBlur = 0;
          ctx.strokeStyle = "#ff1744";
          ctx.lineWidth = 3;
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.roundRect(-size.width/2 - 6, -size.height/2 - 6, size.width + 12, size.height + 12, 8);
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

  // =====================================================
  // PUMP GAME
  // =====================================================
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

  // =====================================================
  // ENGINE GAME
  // =====================================================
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

  // =====================================================
  // TIMER
  // =====================================================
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

  // =====================================================
  // FINISH GAME
  // =====================================================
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

  // =====================================================
  // CLEAR GAME
  // =====================================================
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

  // =====================================================
  // RESIZE HANDLERS
  // =====================================================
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

//Страница проверки на всё
async function provPage() {
  const user = tg.initDataUnsafe.user;

  app.style.backgroundImage = 'none'
  app.style.backgroundColor = 'white'

  render(`
    <p class="меню-текст" id="err_main">Загрузка...</p>
    <p class="баланс" id="err_dop">Пожалуйста, подождите</p>

    <img style="display: block;-webkit-user-select: none;margin: auto" src="https://media.tenor.com/fWGQK_o1IPcAAAAj/stroll-lance.gif">
  `);

  document.getElementById('err_main').style.color = 'black'
  document.getElementById('err_dop').style.color = 'black'

  if(!(await isFromTG())){
    go('NotFromTG')
    return
  }

  const fetchRes = await isSubscribed(user)

  if(fetchRes == 201){
    go('NotSubscribed')
  } else if(fetchRes == 400 || fetchRes == 401) {
    go('badFetch')
  }else if(fetchRes == 200) {
    const res = await send_fetch('/entering', { user: user })
    if (res.status == 200) {
      go('main')
    } else {
      showToast('Произошла ошибка, попробуйте перезайти в бота')
    }
  }
}

Object.freeze(window.Telegram?.WebApp?.initDataUnsafe);

//Страница ошибки захода через тг
function NotFromTGPage() {
  app.style.backgroundImage = 'none'
  app.style.backgroundColor = 'white'
  render( `
    <p class="меню-текст" id="err_main">Ошибка Авторизации</p>

    <p class="баланс" id="err_dop">Судя по всему вы зашли не через приложение Телеграмма.<br>Это приложение Telegram Mini App, чтобы начать им пользоваться, пожалуйста, зайдите в него через ТГ бота @t.me/redcar_F1</p>
  `);

  document.getElementById('err_main').style.color = 'black'
  document.getElementById('err_dop').style.color = 'black'
}

//Страница ошибки подписки на канал
function NotSubscribedPage() {
  app.style.backgroundImage = 'none'
  app.style.backgroundColor = 'white'
  render( `
    <p class="меню-текст" id="err_main">Ошибка Подписки</p>

    <p class="баланс" id="err_dop">Судя по всему вы не подписаны на наш телеграмм канал.<br>Чтобы воспользоваться ботом, подпишитесь на наш телеграмм @t.me/redcar_F1</p>
  `);

  document.getElementById('err_main').style.color = 'black'
  document.getElementById('err_dop').style.color = 'black'
}

//Страница ошибки фетча при проверках
function BadFetchPage() {
  app.style.backgroundImage = 'none'
  app.style.backgroundColor = 'white'
  render( `
    <p class="меню-текст" id="err_main">Ошибка Соединения</p>

    <p class="баланс" id="err_dop">
    Похоже, что у вас плохое соединение, попробуйте сделать следующие действия:<br>
    • Включите сервис, обходящий замедление Telegram<br>
    • Проверьте скорость вашего подключения с инетрнетом при включенном сервисе из первого пункта<br>
    Если ничего не помогает, обратитесь в поддержку, мы всегда рады вам помочь!
    </p>
  `);

  document.getElementById('err_main').style.color = 'black'
  document.getElementById('err_dop').style.color = 'black'
}

//Маршрутизация
let currentRoute = {
  page: 'prov',
  params: {}
};

//Маршруты для форм
function go(page, params = {}) {
  currentRoute.page = page;
  currentRoute.params = params;

  if (page === 'main') MainPage();
  if (page === 'profile') ProfilePage();
  if (page === 'team') TeamPage();
  if (page === 'clans') ClansPage();
  if (page === 'clanEditing') ClanEditingPage();
  if (page === 'clanView') ClanViewPage(params.select);
  if (page === 'rating') UserRatingPage();
  if (page === 'userProfile') UserProfilePage(params);
  if (page === 'createTeam') CreateTeamPage(params.select);
  if (page === 'FAQ') FAQPage();
  if (page === 'support') supportPage();
  if (page === 'chat_support')ChatPage(params.select)
  if (page === 'statistic') StatisticsPage();

  if (page === 'admin_panel') AdminPanelMainPage();
  if (page === 'admin_panel_results') AdminPanelResultsPage();
  if (page === 'admin_panel_clans') AdminPanelCCPage();
  if (page === 'admin_panel_GAR') AdminPanelGAR();
  if (page === 'admin_panel_prices') AdminPanelPrices();
  if (page === 'admin_panel_message') AdminPanelCM();
  if (page === 'admin_panel_support') AdminPanelSupport();
  if (page === 'admin_panel_logs') AdminPanelLogs();

  if (page === 'mini_games_menu') MiniGamesMenuPage();
  if (page === 'race_game') RaceGame();
  if (page === 'repair_game') RepairGame();

  if (page === 'prov') provPage();
  if (page === 'NotFromTG') NotFromTGPage();
  if (page === 'NotSubscribed') NotSubscribedPage();
  if (page === 'badFetch') BadFetchPage();
}

//Привязка событий к кнопкам
function bindEvents() {
  document.querySelectorAll('[data-page]').forEach(btn => {
    btn.onclick = () => go(btn.dataset.page);
  });
}

//Показ главной формы
go('prov');
