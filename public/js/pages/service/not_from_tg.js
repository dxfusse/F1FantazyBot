import { app, render } from '../../script.js';

export function NotFromTGPage() {
  app.style.backgroundImage = 'none';
  app.style.backgroundColor = 'white';
  render(`
    <p class="меню-текст" id="err_main">Ошибка Авторизации</p>

    <p class="баланс" id="err_dop">Судя по всему вы зашли не через приложение Телеграмма.<br>Это приложение Telegram Mini App, чтобы начать им пользоваться, пожалуйста, зайдите в него через ТГ бота @t.me/redcar_F1</p>
  `);

  document.getElementById('err_main').style.color = 'black';
  document.getElementById('err_dop').style.color = 'black';
}
