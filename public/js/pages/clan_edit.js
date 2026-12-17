import { tg, render, send_fetch, showToast, go } from '../script.js';

export async function ClanEditingPage() {
  const app = document.getElementById('app');
  const user = tg.initDataUnsafe.user;
  app.style.backgroundImage = "url('/images/background/background4.png')";

  render(`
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

  document.getElementById('container_clan_editing').style.textAlign = 'center';
  document.getElementById('container_clan_editing').style.maxWidth = '400px';

  const res = await send_fetch('/editClanPage', { user: user });
  const data = res.data;

  if (data.invite_code != null) {
    document.getElementById('invite_code_form').textContent = "Код приглашения: " + data.invite_code;
  } else {
    document.getElementById('invite_code_form').textContent = "Код приглашения: Отсутсвтует";
  }
  const selectEl = document.getElementById('choise_of_users');
  const kickBtn = document.getElementById('kick_user');
  const banBtn = document.getElementById('ban_user');
  const genCode = document.getElementById('generate_code');
  const delClan = document.getElementById('delete_clan');
  const changeCI = document.getElementById('change_clanInfo');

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
      user: selectedUserId,
      kick: true
    };
    const res = await send_fetch('/banKickUserFromClan', data);
    if (res.status == 200) {
      showToast('Игрок успешно кикнут!', true);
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
      user: selectedUserId,
      kick: false
    };
    const res = await send_fetch('/banKickUserFromClan', data);
    if (res.status == 200) {
      showToast('Игрок успешно забанен!', true);
    }
  });

  genCode.addEventListener('click', async () => {
    const res = await send_fetch('/getInvCode', { user: user });
    const data = res.data;
    document.getElementById('invite_code_form').textContent = "Код приглашения: " + data;
    showToast('Код успешно сгенерирован!', true);
    go('clanEditing');
  });

  changeCI.addEventListener('click', async () => {
    const name = document.getElementById('new_clan_name').value;
    const photo = document.getElementById('new_clan_photo').value;
    const data = {
      name: name,
      photo: photo,
      user: user
    };
    const res = await send_fetch('/changeClanNameOrPhoto', data);
    if (res.status == 200) {
      showToast('Данные клана изменены', true);
    }
  });

  delClan.addEventListener('click', async () => {
    if (!confirm('Вы действительно хотите удалить свой клан?')) return;
    const res = await send_fetch('/delClan', { user: user });
    if (res.status == 200) {
      showToast('Клан успешно удалён!', true);
      go('main');
    }
  });
}
