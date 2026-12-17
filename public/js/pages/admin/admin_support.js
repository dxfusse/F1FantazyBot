// /js/pages/admin/AdminPanelSupport.js
(function () {
  const { tg, app, render, send_fetch, go } = window.F1;

  window.AdminPanelSupport = async function AdminPanelSupport() {
    const user = tg.initDataUnsafe.user;
    app.style.backgroundImage = "url('/images/background/background2.jpg')";

    const res = await send_fetch('/checkAdmin', { user: user });
    if (res.status != 200) {
      go('main');
      return;
    }

    render(`
      <p class="меню-текст">Чаты поддержки</p>
      <div class="меню" id="chats"></div>
      
      <button data-page="main" class="кнопка-меню">Назад</button>
    `);

    const res2 = await send_fetch('/getChatsList', { user: user });
    const data = res2.data;

    const main_cont = document.getElementById('chats');

    data.forEach(chat => {
      const btn = document.createElement('button');
      btn.className = 'чаты';

      const img = document.createElement('img');
      img.src = chat.photo;
      img.style.width = '70px';
      img.style.height = '70px';
      img.style.borderRadius = '20px';

      const name = document.createElement('div');
      name.textContent = chat.username;
      name.className = 'баланс';

      btn.append(img, name);

      btn.onclick = () => {
        go('chat_support', { select: chat.id });
      };

      main_cont.appendChild(btn);
    });
  };
})();