// /js/pages/admin/AdminPanelCM.js
(function () {
  const { tg, app, render, send_fetch, showToast, go, server } = window.F1;

  window.AdminPanelCM = async function AdminPanelCM() {
    const user = tg.initDataUnsafe.user;
    app.style.backgroundImage = "url('/images/background/background4.png')";

    const res = await send_fetch('/checkAdmin', { user: user });
    if (res.status != 200) {
      go('main');
      return;
    }

    render(`
      <p class="меню-текст">Админ панель: Рассылка сообщения</p>
      <div class="меню">
        <p class="баланс">Введите сообщение для рассылки</p>
        <textarea class="big-textarea" id="bigInput" rows="10" cols="50"></textarea>
        <button class="кнопка-меню" id="sendCM_fromadmin">Отправить</button>
      </div>
      
      <button data-page="admin_panel" class="кнопка-меню">Назад</button>
    `);

    document.getElementById('sendCM_fromadmin').addEventListener('click', () => {
      const text = document.getElementById('bigInput').value;
      if (text == "") {
        showToast('Нельзя разослать пустое сообщение!');
      } else {
        const data = {
          message: text,
          user: user
        };
        fetch(server + '/sendmsg_fromadmin', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data)
        })
          .then(res => {
            if (res.status == 200) {
              showToast('Сообщение разослано!', true);
            } else {
              showToast('Ошибка!');
            }
          });
      }
    });
  };
})();