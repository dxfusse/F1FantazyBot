import { tg, render, send_fetch } from '../script.js';

export async function StatisticsPage() {
  const app = document.getElementById('app');
  const user = tg.initDataUnsafe.user;
  app.style.backgroundImage = "url('/images/background/background2.jpg')";

  render(`
    <p class="меню-текст">Статистика</p>

    <div class="up_меню2">
      <button class="кнопка2" id="d">Гонщики</button>
      <button class="кнопка2" id="e">Двигатели</button>
      <button class="кнопка2" id="p">Пит-стопы</button>
      <button class="кнопка2" id="b">Мостики</button>
    </div>

    <div class="up_меню2" id="cards_div"></div>

    <div class="up_меню" id="stat_div">
      <p class="absolute">История баллов</p>
      <div class="statistics-chart">
        <canvas id="scoreChart"></canvas>
      </div>
    </div>

    <div class="up_меню" id="changes_div">
      <p class="absolute">Получено баллов за Гран-при</p>
      <div class="up_меню" id="table_changes">
        <p class="up_name">Выберите участника команды для отображения истории изменений</p>
      </div>
    </div>

    <button class="кнопка-меню" data-page="main">Назад</button>

  `);

  document.getElementById('changes_div').style.padding = '40px 5px 20px 5px';
  document.getElementById('stat_div').style.padding = '40px 5px 20px 5px';
  document.getElementById('table_changes').style.background = 'none';
  const cards_div = document.getElementById('cards_div');
  cards_div.style.overflowX = 'auto';
  cards_div.style.overflowY = 'hidden';

  const categories = ['drivers', 'engines', 'pit_stops', 'bridges'];
  let category = categories[0];
  let choise = 'Макс Ферстаппен';

  const ctx = document.getElementById('scoreChart').getContext('2d');
  const gradient = ctx.createLinearGradient(0, 0, 0, 350);
  gradient.addColorStop(0, 'rgba(255,140,0,0.55)');
  gradient.addColorStop(1, 'rgba(255,140,0,0.02)');
  let scoreChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels: ['Гонка 1', 'Гонка 2', 'Гонка 3', 'Гонка 4', 'Гонка 5'],
      datasets: [{
        data: [82, 115, 95, 142, 156],
        borderColor: '#ff8c00',
        backgroundColor: gradient,
        fill: true,
        tension: 0.4,
        borderWidth: 4,
        pointRadius: 7,
        pointHoverRadius: 9,
        pointBackgroundColor: '#ff8c00',
        pointBorderColor: '#ffffff',
        pointBorderWidth: 2
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: {
          grid: { color: 'rgba(255,255,255,0.08)' },
          ticks: { color: '#d0d0d0', font: { size: 14 } }
        },
        y: {
          beginAtZero: true,
          grid: { color: 'rgba(255,255,255,0.08)' },
          ticks: { color: '#d0d0d0' }
        }
      }
    }
  });

  async function loadChanges(category, choise) {
    const table_changes = document.getElementById('table_changes');
    table_changes.innerHTML = '';

    const res2 = await send_fetch('/getStatProfile', { category: category, element: choise, user: user });
    const changes = res2.data;

    for (let i = 0; i < changes.numbers.length; i++) {

      const maindiv = document.createElement('div');
      maindiv.className = 'profile_divs';

      const points = document.createElement('p');
      points.className = 'текст1';
      if (parseInt(changes.points[i]) > 0) {
        points.textContent = `+${changes.points[i]}`;
        points.style.color = '#4caf50';
      } else {
        points.textContent = changes.points[i];
        points.style.color = '#ff0000';
      }

      const events = document.createElement('p');
      events.className = 'текст1';
      events.textContent = changes.events[i];

      const numbers = document.createElement('p');
      numbers.className = 'текст1';
      numbers.textContent = `${changes.numbers[i]} раз(а)`;

      maindiv.appendChild(points);
      maindiv.appendChild(events);
      maindiv.appendChild(numbers);

      const divider = document.createElement('div');
      divider.className = 'divider';

      table_changes.appendChild(maindiv);
      table_changes.appendChild(divider);
    }
  }

  async function loadCategory(category) {

    cards_div.innerHTML = '';
    const res = await send_fetch('/getStatPunkts', { category: category });
    const pos_list = res.data;

    for (let i = 0; i < pos_list.length; i++) {

      const btn = document.createElement('button');
      btn.className = 'кнопка3';

      const img = document.createElement('img');
      img.style.width = '100px';
      img.style.height = '130px';
      img.src = pos_list[i].photo;

      const name = document.createElement('p');
      name.className = 'текст1';
      name.textContent = pos_list[i].name;

      const cost = document.createElement('div');
      cost.className = 'top-player-score bronze';
      cost.style.fontSize = '14px';
      cost.textContent = (parseInt(pos_list[i].cost) / 1_000_000).toFixed(1) + ' Млн';

      const another_subdiv = document.createElement('div');
      another_subdiv.className = 'another_subdiv';

      const star = document.createElement('img');
      star.className = 'prof_img2';
      star.src = 'images/profilePage_pics/score_pic.png';

      const score = document.createElement('p');
      score.className = 'текст1';
      score.textContent = pos_list[i].points.reduce((acc, num) => acc + num, 0);

      another_subdiv.appendChild(star);
      another_subdiv.appendChild(score);

      btn.appendChild(img);
      btn.appendChild(name);
      btn.appendChild(cost);
      btn.appendChild(another_subdiv);

      cards_div.appendChild(btn);

      btn.addEventListener('click', async () => {
        document.querySelectorAll('.кнопка3').forEach(button => {
          button.classList.remove('selected');
        });
        btn.classList.add('selected');

        choise = pos_list[i].name;
        updateChart(pos_list[i].points);
        await loadChanges(category, choise);

      });
    }

    const firstCard = cards_div.querySelector('.кнопка3');
    if (firstCard) {
      firstCard.classList.add('selected');
    }
  }

  function updateChart(points) {
    const labels = points.map((_, i) => `Гонка ${i + 1}`);
    scoreChart.data.labels = labels;
    scoreChart.data.datasets[0].data = points;
    scoreChart.update();
  }

  await loadCategory(category);
  await loadChanges(category, choise);

  const res6 = await send_fetch('/getStatPunkts', { category: category });
  const pos_list = res6.data;
  updateChart(pos_list[0].points);

  document.getElementById('d').addEventListener('click', async () => {
    category = categories[0];
    await loadCategory(categories[0]);
  });
  document.getElementById('e').addEventListener('click', async () => {
    category = categories[1];
    await loadCategory(categories[1]);
  });
  document.getElementById('p').addEventListener('click', async () => {
    category = categories[2];
    await loadCategory(categories[2]);
  });
  document.getElementById('b').addEventListener('click', async () => {
    category = categories[3];
    await loadCategory(categories[3]);
  });
}
