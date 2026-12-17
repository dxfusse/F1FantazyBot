import { app, render } from '../../script.js';

export function BadFetchPage() {
  app.style.backgroundImage = 'none';
  app.style.backgroundColor = 'white';
  render(`
    <p class="меню-текст" id="err_main">Ошибка Соединения</p>

    <p class="баланс" id="err_dop">
    Похоже, что у вас плохое соединение, попробуйте сделать следующие действия:<br>
    • Включите сервис, обходящий замедление Telegram<br>
    • Проверьте скорость вашего подключения с инетрнетом при включенном сервисе из первого пункта<br>
    Если ничего не помогает, обратитесь в поддержку, мы всегда рады вам помочь!
    </p>
  `);

  document.getElementById('err_main').style.color = 'black';
  document.getElementById('err_dop').style.color = 'black';
}
