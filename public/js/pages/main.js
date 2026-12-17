import { tg, app, render, send_fetch } from '../script.js';

export async function MainPage() {
  const user = tg.initDataUnsafe.user;
  app.style.backgroundImage = "url('/images/background/background1.jpg')";

  render(`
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

  const adminBtn = document.getElementById('admin_panel');
  adminBtn.style.display = 'none';

  const res = await send_fetch('/checkAdmin', { user: user });
  if (res.status == 200) {
    adminBtn.style.display = 'block';
  }

  const menuButtons = document.querySelectorAll('.кнопка-меню');
  menuButtons.forEach((btn, index) => {
    setTimeout(() => { btn.classList.add('activate-menuButtons-animation'); }, index * 70);
  });
}
