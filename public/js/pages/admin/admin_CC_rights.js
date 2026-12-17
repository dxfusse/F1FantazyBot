import { tg, app, render, send_fetch, showToast, go, server } from '../../script.js';

export async function AdminPanelCCPage() {
  const user = tg.initDataUnsafe.user;
  app.style.backgroundImage = "url('/images/background/background4.png')";

  const res = await send_fetch('/checkAdmin', { user: user });
  if (res.status != 200) {
    go('main');
    return;
  }

  render(`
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
  document.getElementById('admin_panel_CC_div').style.textAlign = 'center';
  fetch(server + '/getUsersCCDB', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ user: user })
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

        const index = data.username.findIndex(item => item === username);
        if (index != -1) {
          const rights = data.clanCreating[index];
          if (rights) {
            showToast('У игрока уже есть такие права!');
          } else {
            actionRights(username, true);
          }
        } else {
          showToast('Такого игрока не существует!');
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
          const rights = data.clanCreating[index];
          if (!rights) {
            showToast('У игрока и так нет таких прав!');
          } else {
            if (confirm('Вы уверены что хотите отнять права на созданик клана у игрока ' + username + '? Если у него есть клан, он будет удалён!')) {
              actionRights(username, false);
            }
          }
        } else {
          showToast('Такого игрока не существует!');
        }
      });

      function actionRights(user, choise) {
        const data = {
          username: user,
          choise: choise,
          user: tg.initDataUnsafe.user
        };

        fetch(server + '/giveCCRights', {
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
