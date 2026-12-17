import { tg, app, render, send_fetch, go } from '../../script.js';

export async function AdminPanelLogs() {
  const user = tg.initDataUnsafe.user;
  app.style.backgroundImage = "url('/images/background/background2.jpg')";

  const res7 = await send_fetch('/checkAdmin', { user: user });
  if (res7.status != 200) {
    go('main');
    return;
  }

  render(`
    <p class="меню-текст">Логи</p>
    <div class="меню" id="menu">
      <div class="profile_subdivs2">
        <select class="inputs" id="year_select"></select>
        <select class="inputs" id="month_select"></select>
        <select class="inputs" id="day_select"></select>
      </div>
      <div class="фон-переписки" id="logs_div">
      <p id="logs_text"></p>
      </div>
    </div>

    <button data-page="admin_panel" class="кнопка-меню">Назад</button>
  `);

  document.querySelectorAll('.inputs').forEach(select => {
    select.style.color = 'black';
  });

  const res = await send_fetch('/getLogsDates', { user: user });
  const data = res.data;

  const yearSelect = document.getElementById('year_select');
  const monthSelect = document.getElementById('month_select');
  const daySelect = document.getElementById('day_select');
  const logsText = document.getElementById('logs_text');

  data.lvl1.forEach(year => {
    yearSelect.add(new Option(year, year));
  });

  function fillMonths() {
    monthSelect.innerHTML = '';
    daySelect.innerHTML = '';

    const months = data.lvl2.find(item => item.parent === yearSelect.value);
    if (!months) return;

    months.folders.forEach(month => {
      monthSelect.add(new Option(month, month));
    });
    fillDays();
  }

  function fillDays() {
    daySelect.innerHTML = '';

    const days = data.lvl3.find(item => item.parent === monthSelect.value);
    if (!days) return;

    days.documents.forEach(day => {
      daySelect.add(new Option(day, day));
    });
  }

  async function loadLog() {
    if (!daySelect.value) {
      logsText.innerHTML = '';
      return;
    }

    const res = await send_fetch('/getLogText', {
      user: user,
      year: yearSelect.value,
      month: monthSelect.value,
      day: daySelect.value
    });

    let text = res.data;
    text = text.replace(/\[/g, '<br>[');
    if (text.startsWith('<br>')) {
      text = text.substring(4);
    }

    logsText.innerHTML = text;
  }

  yearSelect.addEventListener('change', async () => {
    fillMonths();
    await loadLog();
  });

  monthSelect.addEventListener('change', async () => {
    fillDays();
    await loadLog();
  });

  daySelect.addEventListener('change', loadLog);

  fillMonths();
  loadLog();
}
