import { app, render } from '../../script.js';

export function NotSubscribedPage() {
  app.style.backgroundImage = 'none';
  app.style.backgroundColor = 'white';
  render(`
    <p class="меню-текст" id="err_main">Ошибка Подписки</p>

    <p class="баланс" id="err_dop">Судя по всему вы не подписаны на наш телеграмм канал.<br>Чтобы воспользоваться ботом, подпишитесь на наш телеграмм @t.me/redcar_F1</p>
  `);

  document.getElementById('err_main').style.color = 'black';
  document.getElementById('err_dop').style.color = 'black';
}
