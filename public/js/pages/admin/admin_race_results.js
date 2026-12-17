import { tg, app, render, send_fetch, showToast, go, server } from '../../script.js';

export async function AdminPanelResultsPage() {
  const user = tg.initDataUnsafe.user;
  app.style.backgroundImage = "url('/images/background/background4.png')";

  const res = await send_fetch('/checkAdmin', { user: user });
  if (res.status != 200) {
    go('main');
    return;
  }

  render(`
    <p class="меню-текст">Сохранение результатов</p>

      <div class="div-head-menu">
        <button class="кнопки-перелистывание"> < </button>
        <p id="menu_choise_text" class="текст-меню-админ-панель"></p>
        <button class="кнопки-перелистывание"> > </button>
      </div>
      <div class="arr_меню">
        <select class="arr_inputs" id="admin_select_1"></select>
        <select class="arr_inputs" id="admin_select_2"></select>
        <button class="кнопка-меню" id="save_admin_choice">Сохранить пункт</button>
      </div>
      <div class="arr_меню" id="second_admin_menu">
        <p class="баланс" id="second_admin_menu_text">Ваши изменения</p>
        <div class="разделитель"></div>
        <div class="div-createTeam" id="div_changes_texts">
          <p class="баланс" id="admin_panel_changes">Вы ещё не внесли изменений</p>
        </div>
      </div>


    <button class="кнопка-меню" id="save_all_editions">Сохранить Изменения</button>

    <button data-page="admin_panel" class="кнопка-меню">Назад</button>
  `);

  document.getElementById('save_admin_choice').style.width = '350px'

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

  textEl.innerText = menuTexts[currentIndex];
  sendFetch(fetches[currentIndex]);

  prevBtn.addEventListener('click', () => {
    currentIndex--;
    if (currentIndex < 0) {
      currentIndex = menuTexts.length - 1;
    }
    textEl.innerText = menuTexts[currentIndex];
    document.getElementById('admin_select_1').innerHTML = '';
    document.getElementById('admin_select_2').innerHTML = '';
    sendFetch(fetches[currentIndex]);
  });

  nextBtn.addEventListener('click', () => {
    currentIndex++;
    if (currentIndex >= menuTexts.length) {
      currentIndex = 0;
    }
    textEl.innerText = menuTexts[currentIndex];
    document.getElementById('admin_select_1').innerHTML = '';
    document.getElementById('admin_select_2').innerHTML = '';
    sendFetch(fetches[currentIndex]);
  });

  document.getElementById('save_all_editions').addEventListener('click', async () => {
    if (!confirm('Вы уверены, что хотите сохранить изменения?')) {
      return;
    }
    const data = {
      editions: editions,
      user: user
    };
    const res = await send_fetch('/saveRaceResult', data);
    if (res.status == 200) {
      showToast('Вы сохранили результаты гонок!', true);
    } else if (res.status == 201) {
      showToast('Результаты гонок уже сохранены!');
    } else if (res.status == 202) {
      showToast('Заполнены не все составляющие команды!');
    } else if (res.status == 203) {
      showToast('Ошибка: Не заполнены все позиции гонщиков');
    } else if (res.status == 204) {
      showToast('Ошибка: Не заполнены все позиции двигателей');
    } else if (res.status == 205) {
      showToast('Ошибка: Не заполнены все позиции пит стопов');
    } else if (res.status == 206) {
      showToast('Ошибка: Не заполнены все позиции мостиков');
    } else if (res.status == 300) {
      go('main');
    } else {
      showToast('Ошибка сохранения результатов!');
    }
  });

  function sendFetch(choice) {
    const data = {
      choice: choice,
      user: user
    };
    fetch(server + '/getDBCoefsForAP', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    })
      .then(res => res.json())
      .then(data => {
        const select1 = document.getElementById('admin_select_1');
        const select2 = document.getElementById('admin_select_2');

        const saveBtn = document.getElementById('save_admin_choice');

        select1.innerHTML = '';
        select2.innerHTML = '';

        data.database.forEach(variant => {
          const option = document.createElement('option');
          option.value = variant;
          option.textContent = variant;
          option.style.color = 'black';
          select1.appendChild(option);
        });

        data.adminTools.forEach(variant => {
          const option = document.createElement('option');
          option.value = variant;
          option.textContent = variant;
          option.style.color = 'black';
          select2.appendChild(option);
        });

        saveBtn.onclick = () => {
          const select1_val = select1.value;
          const select2_val = select2.value;

          const key = fetches[currentIndex];

          const existingEdit = editions[key].find(
            e => e.name === select1_val && e.event === select2_val
          );

          if (existingEdit) {
            existingEdit.number += 1;
          } else {
            editions[key].push({
              name: select1_val,
              event: select2_val,
              number: 1
            });
          }

          const changesEl = document.getElementById('admin_panel_changes');
          const titleEl = document.getElementById('second_admin_menu_text');

          const lines = Object.entries(editions)
            .flatMap(([key, arr]) => {
              const index = fetches.indexOf(key);
              const category = menuTexts[index];

              return arr.map(
                e => `${e.name} (${category}) - ${e.event} (x${e.number})`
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
