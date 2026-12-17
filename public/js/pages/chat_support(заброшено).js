import { tg, app, render, send_fetch, showToast, go, server } from '../script.js';

export async function ChatPage(select) {
  const user = tg.initDataUnsafe.user;
  app.style.backgroundImage = "url('/images/background/background2.jpg')";

  const res = await send_fetch('/checkAdmin', { user: user });
  if (res.status != 200) {
    go('main');
    return;
  }

  render(`
    <p class="меню-текст" id="Chat_main_text">Поддержка</p>
    <div class="меню">
      <div class="фон-переписки" id="chat_back">
      </div>
      <textarea class="инпут-поддержка" id="support_input" placeholder="Ответить пользователю"></textarea>
      <button class="кнопка-меню" id="send_support_message1">Отправить</button>
    </div>

    <button data-page="admin_panel" class="кнопка-меню">Назад</button>
  `);

  const data1 = {
    user: user,
    polzovatel: select
  };
  const res2 = await send_fetch('/getChatFromAdmin', data1);
  const data = res2.data;

  document.getElementById('Chat_main_text').innerText = `Чат с ${data.username}`;

  const container = document.getElementById('chat_back');
  data.history.forEach(chat => {
    const textbox = document.createElement('div');
    if (chat.admin) {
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

  document.getElementById('send_support_message1').addEventListener('click', () => {
    const message = document.getElementById('support_input').value;
    if (message != "") {
      const data2 = {
        message: message,
        to_user: data.id,
        from_admin: user
      };
      fetch(server + '/send_support_message_from_admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data2)
      })
        .then(res => {
          if (res.status == 200) {
            showToast('Сообщение отправлено!', true);
            go('admin_panel');
          } else {
            showToast('Ошибка!');
          }
        });
    } else {
      showToast('Сначала напиши сообщение!');
    }
  });
}
