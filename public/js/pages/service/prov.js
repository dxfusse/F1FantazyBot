import { tg, app, render, go, showToast, isFromTG, isSubscribed, send_fetch } from '../../script.js';

export async function provPage() {
  const user = tg.initDataUnsafe.user;

  app.style.backgroundImage = 'none';
  app.style.backgroundColor = 'white';

  render(`
    <p class="меню-текст" id="err_main">Загрузка...</p>
    <p class="баланс" id="err_dop">Пожалуйста, подождите</p>

    <img style="display: block;-webkit-user-select: none;margin: auto" src="https://media.tenor.com/fWGQK_o1IPcAAAAj/stroll-lance.gif">
  `);

  document.getElementById('err_main').style.color = 'black';
  document.getElementById('err_dop').style.color = 'black';

  if (!(await isFromTG())) {
    go('NotFromTG');
    return;
  }

  const fetchRes = await isSubscribed(user);

  console.log('Результат проверки подписки:', fetchRes);
  console.log('Тип результата:', typeof fetchRes);
  console.log('Пользователь:', user);

  if (fetchRes == 201) {
    go('NotSubscribed');
  } else if (fetchRes == 400 || fetchRes == 401) {
    go('badFetch');
  } else if (fetchRes == 200) {
    const res = await send_fetch('/entering', { user: user });
    if (res.status == 200) {
      go('main');
    } else {
      showToast('Произошла ошибка, попробуйте перезайти в бота');
    }
  }
}
