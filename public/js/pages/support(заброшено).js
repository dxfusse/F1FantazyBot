import { tg, app, render, send_fetch, showToast, go, server } from '../script.js';

export async function supportPage() {
  const user = tg.initDataUnsafe.user;
  app.style.backgroundImage = "url('/images/background/background2.jpg')";

  render(`
    <p class="меню-текст">Поддержка</p>
    <div class="меню">
      <div class="фон-переписки" id="chat_back_user">
      </div>
      <textarea class="инпут-поддержка" id="support_input" placeholder="Какая у вас проблема?"></textarea>
      <button class="кнопка-меню" id="send_support_message">Отправить</button>
    </div>

    <button data-page="main" class="кнопка-меню">Назад</button>
  `);

  const res = await send_fetch('/getChatFromUser', { user: user });
  const data = res.data;

  const container = document.getElementById('chat_back_user');
  data.history.forEach(chat => {
    const textbox = document.createElement('div');
    if (!chat.admin) {
      textbox.className = 'синее-смс';
    } else {
      textbox.className = 'серое-смс';
    }

    const text = document.createElement('div');
    text.className = 'текст-смс';
    text.innerText = chat.message;

    const time = document.createElement('div');
    time.innerText = chat.time;
    time.className = 'время-смс';

    textbox.appendChild(text);
    textbox.appendChild(time);
    container.appendChild(textbox);
  });

  document.getElementById('send_support_message').addEventListener('click', () => {
    const message = document.getElementById('support_input').value;
    if (message != "") {
      const data = {
        message: message,
        user: user
      };
      fetch(server + '/get_support_message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      })
        .then(res => {
          if (res.status == 200) {
            showToast('Ваше сообщение получено!', true);
            go('main');
          } else if (res.status == 201) {
            showToast('Админ не может писать в поддержку!');
          } else {
            showToast('Ошибка!');
          }
        });
    } else {
      showToast('Сначала напишите свой вопрос или проблему!');
    }
  });
}
