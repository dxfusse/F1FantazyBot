import { tg, app, render, send_fetch, showToast, go, server } from '../../script.js';

export async function AdminPanelMainPage() {
  const user = tg.initDataUnsafe.user;
  app.style.backgroundImage = "url('/images/background/background4.png')";

  const res = await send_fetch('/checkAdmin', { user: user });
  if (res.status != 200) {
    go('main');
    return;
  }

  render(`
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
    if (confirm('Вы уверены, что хотите начать новую гонку?')) {
      fetch(server + '/nextRace', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user: user })
      })
        .then(res => {
          if (res.status == 200) {
            showToast('Новая гонка начата!', true);
          } else if (res.status == 300) {
            showToast('Ты не админ');
          }
        });
    }
  });

  const menuButtons = document.querySelectorAll('.кнопка-меню');
  menuButtons.forEach((btn, index) => {
    setTimeout(() => {
      btn.classList.add('activate-menuButtons-animation');
    }, index * 70);
  });
}
