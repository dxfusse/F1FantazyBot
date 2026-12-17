import { tg, app, render, send_fetch, showToast, go, server } from '../../script.js';

export async function AdminPanelGAR() {
  const user = tg.initDataUnsafe.user;
  app.style.backgroundImage = "url('/images/background/background4.png')";

  const res = await send_fetch('/checkAdmin', { user: user });
  if (res.status != 200) {
    go('main');
    return;
  }

  render(`
    <p class="меню-текст">Админ панель: Выдача прав админа</p>
    <div class="меню" id="admin_panel_AR_div">
      <p class="баланс">Введите ник игрока, которому хотите выдать права администратора</p>
      <input class="inputs" placeholder="Вводите ник, указанный в тг через @ (без @)" id="username_forAR">
      <button class="кнопка-меню" id="giveARRightBtn">Выдать права</button>
      <button class="кнопка-меню" id="cancelARRightBtn">Забрать права</button>
    </div>

    <button data-page="admin_panel" class="кнопка-меню">Назад</button>
  `);
  document.getElementById('admin_panel_AR_div').style.textAlign = 'center';
  fetch(server + '/getUsersARDB', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ user: user })
  })
    .then(res => res.json())
    .then(data => {
      const inputEl = document.getElementById('username_forAR');
      const giveRightBtn = document.getElementById('giveARRightBtn');
      const cancelRightBtn = document.getElementById('cancelARRightBtn');
      alert(JSON.stringify(data));

      giveRightBtn.addEventListener('click', () => {
        const username = inputEl.value.trim();

        if (!username) {
          showToast('Введите ник', false);
          return;
        }

        const index = data.username.findIndex(item => item === username);
        if (index != -1) {
          showToast('У пользователя уже есть права админа или его не существует');
        } else {
          actionRights(username, true);
        }
      });

      cancelRightBtn.addEventListener('click', () => {
        const username = inputEl.value.trim();

        if (!username) {
          showToast('Введите ник', false);
          return;
        }

        const index = data.username.findIndex(item => item === username);
        if (index != -1) {
          actionRights(username, false);
        } else {
          showToast('У пользователя и так нет прав админа или его не существует');
        }
      });

      function actionRights(user, choise) {
        const data = {
          username: user,
          choise: choise,
          user: tg.initDataUnsafe.user
        };

        fetch(server + '/giveAdminRights', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data)
        })
          .then(res => {
            if (res.status === 200) {
              showToast('Успешно!', true);
            } else if (res.status === 300) {
              go('main');
            }
          });
      }
    });
}
