import { tg, app, render, send_fetch, showToast, go, server } from '../../script.js';

export async function AdminPanelPrices() {
  const user = tg.initDataUnsafe.user;
  app.style.backgroundImage = "url('/images/background/background4.png')";

  const res = await send_fetch('/checkAdmin', { user: user });
  if (res.status != 200) {
    go('main');
    return;
  }

  render(`
    <p class="меню-текст">Админ панель: Редактирование цен</p>
    <div class="меню" id="container_admin_panel1">
      <div class="div-head-menu">
        <button class="кнопки-перелистывание"> < </button>
        <p id="menu_choise_text" class="текст-меню-админ-панель"></p>
        <button class="кнопки-перелистывание"> > </button>
      </div>
      <div class="меню">
        <select class="inputs" id="admin_select_1"></select>
        <img src="https://i.postimg.cc/CLydQwh1/down_Arrow.png" id="downArrow">
        <input class="inputs" id="admin_select_2" type="number">
        <button class="кнопка-меню" id="save_admin_choice">Сохранить пункт</button>
      </div>
      <div class="меню" id="second_admin_menu">
        <p class="баланс" id="second_admin_menu_text">Ваши изменения</p>
        <div class="разделитель"></div>
        <div class="div-createTeam" id="div_changes_texts">
          <p class="баланс" id="admin_panel_changes">Вы ещё не внесли изменений</p>
        </div>
      </div>
    </div>

    <button class="кнопка-меню" id="save_all_editions">Сохранить Изменения</button>

    <button data-page="admin_panel" class="кнопка-меню">Назад</button>
  `);

  document.getElementById('container_admin_panel1').style.width = '380px';
  document.getElementById('second_admin_menu').style.width = '350px';
  document.getElementById('admin_panel_changes').style.fontSize = '14px';
  document.getElementById('div_changes_texts').style.width = '350px';
  document.getElementById('div_changes_texts').style.alignItems = 'center';
  document.getElementById('div_changes_texts').style.maxHeight = '100px';
  document.querySelectorAll('.inputs').forEach(element => {
    element.style.width = '300px';
  });

  const menuTexts = ['Пилоты', 'Двигатели', 'Пит-стопы', 'Мостики'];
  const fetches = ['drivers', 'engines', 'pit_stops', 'bridges'];

  let currentIndex = 0;
  let editions = {
    drivers: [],
    engines: [],
    pit_stops: [],
    bridges: []
  };
  const textEl = document.getElementById('menu_choise_text');
  const prevBtn = document.querySelector('.кнопки-перелистывание:first-child');
  const nextBtn = document.querySelector('.кнопки-перелистывание:last-child');
  document.getElementById('downArrow').style.width = '60px';
  document.getElementById('downArrow').style.height = '40px';

  textEl.innerText = menuTexts[currentIndex];
  sendFetch(fetches[currentIndex]);

  prevBtn.addEventListener('click', () => {
    currentIndex--;
    if (currentIndex < 0) {
      currentIndex = menuTexts.length - 1;
    }
    textEl.innerText = menuTexts[currentIndex];
    document.getElementById('admin_select_1').innerHTML = '';
    sendFetch(fetches[currentIndex]);
  });

  nextBtn.addEventListener('click', () => {
    currentIndex++;
    if (currentIndex >= menuTexts.length) {
      currentIndex = 0;
    }
    textEl.innerText = menuTexts[currentIndex];
    document.getElementById('admin_select_1').innerHTML = '';
    sendFetch(fetches[currentIndex]);
  });

  document.getElementById('save_all_editions').addEventListener('click', () => {
    if (!confirm('Вы уверены, что хотите сохранить изменения?')) {
      return;
    }
    const data = {
      editions: editions,
      user: user
    };
    fetch(server + '/saveNewPrices', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    })
      .then(res => {
        if (res.status == 200) {
          showToast('Вы сохранили новые цены!', true);
        } else if (res.status == 300) {
          go('main');
        } else {
          showToast('Ошибка!', false);
        }
      });
  });

  function sendFetch(choice) {
    const data = {
      choice: choice,
      user: user
    };
    fetch(server + '/getDBPrices', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    })
      .then(res => res.json())
      .then(data => {
        const select1 = document.getElementById('admin_select_1');
        const priceInput = document.getElementById('admin_select_2');
        const saveBtn = document.getElementById('save_admin_choice');

        select1.innerHTML = '';

        data.database.forEach((name, index) => {
          const option = document.createElement('option');
          option.value = name;
          option.textContent = name;
          option.style.color = 'black';
          option.dataset.price = data.price[index];
          select1.appendChild(option);
        });

        if (select1.options.length > 0) {
          priceInput.value = select1.options[0].dataset.price;
        }

        select1.onchange = () => {
          const selected = select1.options[select1.selectedIndex];
          priceInput.value = selected.dataset.price;
        };

        saveBtn.onclick = () => {
          const name = select1.value;
          const cost = Number(priceInput.value);
          const key = fetches[currentIndex];

          const existing = editions[key].find(e => e.name === name);

          if (existing) {
            existing.cost = cost;
          } else {
            editions[key].push({ name, cost });
          }

          const changesEl = document.getElementById('admin_panel_changes');
          const titleEl = document.getElementById('second_admin_menu_text');

          const lines = Object.entries(editions)
            .flatMap(([key, arr]) => {
              const index = fetches.indexOf(key);
              const category = menuTexts[index];

              return arr.map(
                e => `${e.name} (${category}) — $${e.cost}`
              );
            });

          titleEl.textContent = 'Ваши изменения (Не сохранено!)';
          changesEl.innerHTML = lines.length
            ? lines.join('<br>')
            : 'Вы ещё не внесли изменений';
        };
      });
  }
}
