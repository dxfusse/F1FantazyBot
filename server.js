const { Telegraf } = require('telegraf');
const { SocksProxyAgent } = require('socks-proxy-agent');
const fs = require('fs');
const express = require('express');
const path = require('path');
const crypto = require('crypto');
const app = express();

/*
ПОЯСНЕНИЕ ЗА КОД

Не вижу смысла объяснять как работает серверная часть, 
максимально простой и понятный код с базовыми методами известные каждому,
кто хоть раз за свою жизнь кодил бэкэнд на js, описание функций есть, за пол вечера можно понять как работает весь код
перед запуском бота закинуть в окружение переменные из раздела "//бот"

РЕКОМЕНДАЦИИ

Все запросы лучше делать через POST, ответом возвращаем либо 2xx если удачно, либо 4xx, если неудачно, либо отправляем json ответ,
на клиентской части есть обработчик ответа, он поймёт любой из вышеперечисленных ответов, сломать систему можно только намеренно
Если база пользоваелей будет 1000+ активных, то переходим на SQL, пока хватит обыного json с функциями получения и отправки данных
*/

//бот
const PORT = process.env.PORT;
const BOT_TOKEN = process.env.BOT_TOKEN;
const WEB_APP_URL = 'https://89-104-74-4.cloudvps.regruhosting.ru';

const telegramAgent = new SocksProxyAgent('socks5h://127.0.0.1:10808');

const bot = new Telegraf(BOT_TOKEN, {
  telegram: {
    agent: telegramAgent
  }
});

app.use(express.json());

//статика
app.use(express.static(path.join(__dirname, 'public')));

//гет на мэйн
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

//Отправка сообщения в тг
bot.start((ctx) => {
  ctx.reply(
    'Привет! Это Фэнтези Формула-1 в Телеграм от нашего канала. В нем ты можешь создать свою команду и бороться с другими пользователями за титул чемпиона.\nЧтобы начать, нажми кнопку "Начать" ниже!',
    {
      reply_markup: {
        inline_keyboard: [
          [{ text: '🚀 Начать', web_app: { url: WEB_APP_URL } }]
        ]
      }
    }
  );
});

app.listen(PORT, () => { 
  console.log('Сервер бота запущен');
});

bot.launch()
  .then(() => {
    console.log('Бот запущен');
  })
  .catch((error) => {
    console.error('Ошибка запуска бота:', error);
  });

const null_choise = "https://i.postimg.cc/3RZptg3w/vopros.png"
let database = null;
const score_to_money = 10000;

const logDir = path.join(__dirname, 'logs');
const DB_Dir = path.join(__dirname, 'DB saves');

if (!fs.existsSync(logDir)) {
  fs.mkdirSync(logDir, { recursive: true });
}

function createLog(message) {

  const now = new Date();

  const day = String(now.getDate()).padStart(2, '0');
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const year = String(now.getFullYear());

  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');

  const monthNames = [
    'Январь',
    'Февраль',
    'Март',
    'Апрель',
    'Май',
    'Июнь',
    'Июль',
    'Август',
    'Сентябрь',
    'Октябрь',
    'Ноябрь',
    'Декабрь'
  ];

  const monthName = monthNames[now.getMonth()];

  const formattedTime =`[${day}-${month}-${year}, ${hours}:${minutes}]`;

  const yearDir = path.join(logDir, year);
  const monthDir = path.join(yearDir, `${month} (${monthName})`);

  if (!fs.existsSync(yearDir)) {
    fs.mkdirSync(yearDir, { recursive: true });
  }

  if (!fs.existsSync(monthDir)) {
    fs.mkdirSync(monthDir, { recursive: true });
  }

  const logFile = path.join(monthDir, `${day}-${month}-${year}.log`);
  const line = `${formattedTime} ${message}\n`;
  console.log(line.trim());

  fs.appendFile(logFile, line, err => {
    if (err) {
      console.error( 'Ошибка записи лога:', err );
    }
  });
}

if (!fs.existsSync(DB_Dir)) {
  fs.mkdirSync(DB_Dir);
}

function saveDB(){
  const now = new Date();

  const day = String(now.getDate()).padStart(2, '0');
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const year = now.getFullYear();
  const date = `${day}-${month}-${year}`

  const DBFile = path.join(DB_Dir, `database-${date}.json`);
  fs.copyFileSync('database.json', DBFile);
  createLog('База данных сохранена')
}

//Инициализация базы данных
function initDatabase() {
  const filePath = 'database.json';

  try {
    if (!fs.existsSync(filePath)) {
      createLog('База данных не существует, создаем...');
      return createNewDatabase();
    }
    const data = fs.readFileSync(filePath, 'utf8');

    if (!data.trim()) {
      createLog('База данных пустая, создаем скелет...');
      return createNewDatabase();
    }

    database = JSON.parse(data);
   createLog('База данных загружена');

  } catch (error) {
    createLog('Ошибка при загрузке базы данных:', error);
    throw error;
  }

  return database;
}

//Создание базы данных
function createNewDatabase() {
  database = {
    users: [],
    race_id: 1,
    predict_accepting: true,
    race_results: {},
    clans : [],
    drivers: [],
    engines: [],
    pit_stops: [],
    bridges: [],
    coefficients : {
        drivers: [
          { event: 'Вылетел в Q3', points: -2 },
          { event: 'Прошел в Q2', points: 1 },
          { event: 'Прошел в Q3', points: 2 },
          { event: 'Выиграл квалификацию', points: 3 },
          { event: 'Совершил обгон', points: 2 },
          { event: 'Допустил ошибку', points: -2 },
          { event: 'Потерял позицию', points: -2 },
          { event: 'Отобрал позицию', points: 2 },
          { event: 'Сход с дистанции', points: -8 },
          { event: 'Выиграл гонку', points: 10 },
          { event: 'Приехал на подиум', points: 8 },
          { event: 'Заработал штраф', points: -3 },
          { event: 'Приехал в очки', points: 3 },
          { event: 'Оказался вне очков', points: -2 },
          { event: 'Гонщик дня', points: 5 }
        ],
        engines: [
          { event: 'Вылетел в Q3', points: -2 },
          { event: 'Прошел в Q2', points: 1 },
          { event: 'Прошел в Q3', points: 2 },
          { event: 'Выиграл квалификацию', points: 3 },
          { event: 'Сход с дистанции', points: -15 },
          { event: 'Выиграл гонку', points: 10 },
          { event: 'Приехал на подиум', points: 8 },
          { event: 'Приехал в очки', points: 3 },
          { event: 'Оказался вне очков', points: -2 }
        ],
        bridges: [
          { event: 'Вылетел в Q3', points: -2 },
          { event: 'Прошел в Q2', points: 1 },
          { event: 'Прошел в Q3', points: 2 },
          { event: 'Выиграл квалификацию', points: 3 },
          { event: 'Выиграл гонку', points: 10 },
          { event: 'Приехал на подиум', points: 8 },
          { event: 'Приехал в очки', points: 3 },
          { event: 'Оказался вне очков', points: -2 },
          { event: 'Удачная стратегия', points: 5 },
          { event: 'Провальная стратегия', points: -5 }
        ],
        pit_stops: [
          { event: 'Лучший пит-стоп уикенда', points: 9 },
          { event: 'Ошибка на пит-стопе', points: -5 },
          { event: 'Удачная остановка', points: 7 },
          { event: 'Удачный двойной пит-стоп', points: 10 }
        ]
    }
  };

  fs.writeFileSync('database.json', JSON.stringify(database, null, 2));
  createLog('Новая база данных создана');

  return database;
}

//Отправить сообщение
async function sendMessage(chatId, text) {
  try {
    await bot.telegram.sendMessage(chatId, text);
    return { ok: true };
  } catch (error) {
    createLog(`Ошибка отправки сообщения в Telegram (${chatId}): ${error}`);
    return { ok: false, description: error.message };
  }
}

initDatabase();

//Проверяем запрос от тг с клиента
function verifyTelegramInitData(initData) {
  const params = new URLSearchParams(initData);

  const hash = params.get('hash');
  if (!hash) {
    console.log('Хеш отсутствует в initData');
    return false;
  }
  params.delete('hash');

  const keys = Array.from(params.keys()).sort();

  let dataCheckString = '';
  for (const key of keys) { dataCheckString += `${key}=${params.get(key)}\n` }
  dataCheckString = dataCheckString.slice(0, -1);

  const secretKey = crypto.createHmac('sha256', 'WebAppData').update(process.env.BOT_TOKEN).digest();
  const computedHash = crypto.createHmac('sha256', secretKey).update(dataCheckString).digest('hex');

  return computedHash === hash;
}

//Верификация пользователя через телеграм (Проверка что зашёл с тг)
app.post('/verify-telegram', async (req, res) => {
  const { initData, user } = req.body;

  if (!initData) {
    console.log('initData отсутствует в запросе');
    return res.status(400).json({
      error: 'Missing initData',
      message: 'Не переданы данные для верификации'
    });
  }

  if (!user || !user.id) {
    console.log('Данные пользователя отсутствуют');
    return res.status(400).json({
      error: 'Missing user data',
      message: 'Не переданы данные пользователя'
    });
  }

  console.log(`Верификация пользователя: ${user.first_name} (${user.username || 'без юзернейма'})`);

  const isValid = verifyTelegramInitData(initData);

  if (!isValid) {
    console.log(`Верификация провалена для ${user.first_name}`);
    createLog(`Попытка подделки данных ${user.first_name} (${user.username}) при заходе в бота, возможен вход через браузер с ложными данными`);

    let admins = []
    database.users.forEach(u => {
      if(u.admin){ admins.push(u.id) }
    })

    for (const admin of admins) {
      try {
        const result = await sendMessage(admin, `РАССЫЛКА ДЛЯ АДМИНОВ\n\nПользователь ${user.first_name} (${user.username}) не прошёл верификацию при заходе в бота. Возможна попытка захода с фальшивыми данными`);

        if (!result.ok) {
          createLog(`Ошибка отправки сообщения админу ${admin.first_name}(${admin.username}) о провале верификации`);
        }

      } catch (error) {
        createLog(`Ошибка отправки сообщения админу ${admin.first_name}(${admin.username}) о провале верификации: ${error}`);
      }
    }

    return res.status(401).json({
      error: 'Invalid signature',
      message: 'Подпись не прошла проверку'
    });
  }

  try {
    const params = new URLSearchParams(initData);
    const userFromInit = JSON.parse(params.get('user') || '{}');

    if (userFromInit.id !== user.id) {
      console.log(`Несовпадение ID: ${userFromInit.id} и ${user.id}`);
      return res.status(403).json({
        error: 'User mismatch',
        message: 'ID пользователя не совпадает с подписанными данными'
      });
    }

  } catch (error) {
    console.error('Ошибка при парсинге initData:', error);
    return res.status(400).json({
      error: 'Parse error',
      message: 'Ошибка при обработке данных'
    });
  }

  console.log(`Верификация успешна для ${user.first_name} (${user.username || 'Без юзернейма'})`);

  res.status(200).json({
    success: true,
    message: 'Верификация пройдена успешно'
  });
});

//Проверям подписку на ТГК
app.post('/checkSubscription', async (req, res) => {
  const user = req.body.user;
  const channel = '@redcar_F1';

  try {
    const data = await bot.telegram.getChatMember(channel, user.id);

    if (!data || !data.status) {
      console.error('Ошибка при проверке подписки: Telegram не вернул статус участника');
      return res.sendStatus(401);
    }

    const status = data.status;

    if (status === 'member' || status === 'administrator' || status === 'creator') {
      return res.sendStatus(200);
    } else {
      createLog(`Зашёл пользователь ${user.first_name}(${user.username}) без подписки на тгк`);
      return res.sendStatus(201);
    }
  } catch (error) {
    console.error('Ошибка проверки подписки на ТГК:', error);

    return res.sendStatus(401);
  }
});

app.post('/getLink', (req, res) =>{
  res.json(data);
});

//Вход пользователя + проверка на регистрацию
app.post('/entering', (req, res) => {
  const user = req.body.user;

  const exists = database.users.some(u => u.id === user.id);
  if (!exists) {
    const new_user = {
      id: user.id,
      first_name:  user.first_name,
      last_name:  user.last_name,
      language: user.language_code,
      username: user.username,
      photo : user.photo_url,
      team : {
        racer1 : null,
        racer2 : null,
        engine : null,
        pit_stop : null,
        bridge : null
      },
      team_changing: true,
      score: 0,
      money: 100000000,
      team_cost : 0,
      clan : null,
      creatingClan : false,
      admin : false,
      minigames : {
        raceGame : {
          commonScore : 0,
          lastScore : 0
        },
        repairGame: {
          bestScore: null,
          lastScore: null
        }
      },
      private_profile : true
    };
    createLog(`В базу данных добавлен новый пользователь: ${user.first_name}(${user.username})`)
    database.users.push(new_user);
    fs.writeFileSync('database.json', JSON.stringify(database, null, 2));
  }else{
    const bd_user = database.users.find(item => item.id == user.id);
    let edited = false;
    if (bd_user.first_name != user.first_name){
      database.users.find(item => item.id == user.id).first_name = user.first_name;
      edited = true;
    }
    if (bd_user.last_name != user.last_name ){
      database.users.find(item => item.id == user.id).last_name = user.last_name;
      edited = true;
    }
    if (bd_user.username != user.username){
     database.users.find(item => item.id == user.id).username = user.username;
      edited = true;
    }
    if (bd_user.photo != user.photo_url){
      database.users.find(item => item.id == user.id).photo = user.photo_url;
      edited = true;
    }
    if (user.id == 774319557 || user.id == 1024089952){
      database.users.find(item => item.id == user.id).admin = true;
      database.users.find(item => item.id == user.id).creatingClan = true;
    }
    if(edited){
      fs.writeFileSync('database.json', JSON.stringify(database, null, 2));
      createLog(`Данные пользователя ${user.first_name}(${user.username}) были перезаписаны в базу данных`)
    }
  }
  res.sendStatus(200);
});

//Получение инфы о пользователе
app.post('/getUserInfo', (req, res) =>{
  const user = req.body.user;
  let user_clan = null
  const user_db = database.users.find(item => item.id == user.id)
  if(user_db.clan != null){
    const cid = user_db.clan
    user_clan = database.clans.find(item => item.id == cid).name
  }
  const data = {
    score : user_db.score,
    photo: user_db.photo,
    money : user_db.money,
    team_cost : user_db.team_cost,
    clan : user_clan,
    private_profile : user_db.private_profile
  }
  res.json(data);
});

//Получение инфы о команде пользователе
app.post('/getTeamInfo', (req, res) =>{
  const user_req = req.body.user;
  const user = database.users.find(item => item.id == user_req.id);
  createLog(`Пользователь  ${user.first_name}(${user.username}) хочет посмотреть свою команду`)
  let data = {
    racer1 : null,
    racer2 : null,
    engine : null,
    pit_stop : null,
    bridge : null,
    money: user.money,
    team_changing : user.team_changing,
  }
  if (user.team.racer1 != null){
    data.racer1 = database.drivers.find(item => item.id == user.team.racer1)
  }else{
    data.racer1 = {
      name: "Не выбран",
      cost : 0,
      photo: null_choise,
      points : [0]
    }
  }
  if (user.team.racer2 != null){
    data.racer2 = database.drivers.find(item => item.id == user.team.racer2)
  }else{
    data.racer2 = {
      name: "Не выбран",
      cost : 0,
      photo: null_choise,
      points : [0]
    }
  }
  if (user.team.engine != null){
    data.engine = database.engines.find(item => item.id == user.team.engine)
  }else{
    data.engine = {
      name: "Не выбран",
      cost : 0,
      photo: null_choise,
      points : [0]
    }
  }
  if (user.team.pit_stop != null){
    data.pit_stop = database.pit_stops.find(item => item.id == user.team.pit_stop)
  }else{
    data.pit_stop = {
      name: "Не выбран",
      cost : 0,
      photo: null_choise,
      points : [0]
    }
  }
  if (user.team.bridge != null){
    data.bridge = database.bridges.find(item => item.id == user.team.bridge)
  }else{
    data.bridge = {
      name: "Не выбран",
      cost : 0,
      photo: null_choise,
      points : [0]
    }
  }
  res.json(data);
})

//Получить список
app.post('/getList', (req, res) =>{
  const choise = req.body.choise;
  const user = req.body.user;

  if (choise == 'racer1' || choise == 'racer2'){
    const data = {
      balance : database.users.find(item => item.id == user.id).money,
      base : database.drivers
    }
    res.json(data);
  }
  if (choise == 'engine'){
    const data = {
      balance : database.users.find(item => item.id == user.id).money,
      base : database.engines
    }
    res.json(data);
  }
  if (choise == 'pit_stop'){
    const data = {
      balance : database.users.find(item => item.id == user.id).money,
      base : database.pit_stops
    }
    res.json(data);
  }
  if (choise == 'bridge'){
    const data = {
      balance : database.users.find(item => item.id == user.id).money,
      base : database.bridges
    }
    res.json(data);
  }
})

//Выбор элеметов команды
app.post('/selectTeamOpt', (req, res) =>{
  const uid = req.body.user;
  const choise = req.body.option;
  const name = req.body.name;
  const user = database.users.find(item => item.id == uid)

  createLog(`Пользователь ${user.first_name}(${user.username}) выбрал себе: ${choise}, а именно: ${name}`)

  if (choise == 'racer1'){
    const driver = database.drivers.find(item => item.name == name);
    if(driver.id != user.team.racer2){
      user.team.racer1 = driver.id;
      fs.writeFileSync('database.json', JSON.stringify(database, null, 2));
      createLog(`Выбор сохранён`)
      res.sendStatus(200);
    } else {
      createLog(`Ошибка: выбранный пилот уже используется игроком`)
      res.sendStatus(201);
    }
  }

  if (choise == 'racer2'){
    const driver = database.drivers.find(item => item.name == name);
    if(driver.id != user.team.racer1){
      user.team.racer2 = driver.id;
      fs.writeFileSync('database.json', JSON.stringify(database, null, 2));
      createLog(`Выбор сохранён`)
      res.sendStatus(200);
    } else {
      createLog(`Ошибка: выбранный пилот уже используется игроком`)
      res.sendStatus(201);
    }
  }

  if (choise == 'engine'){
    const engine = database.engines.find(item => item.name == name);
    user.team.engine = engine.id;
    fs.writeFileSync('database.json', JSON.stringify(database, null, 2));
    createLog(`Выбор сохранён`)
    res.sendStatus(200);
  }

  if (choise == 'pit_stop'){
    const pit_stop = database.pit_stops.find(item => item.name == name);
    user.team.pit_stop = pit_stop.id;
    fs.writeFileSync('database.json', JSON.stringify(database, null, 2));
    createLog(`Выбор сохранён`)
    res.sendStatus(200);
  }

  if (choise == 'bridge'){
    const bridge = database.bridges.find(item => item.name == name);
    user.team.bridge = bridge.id;
    fs.writeFileSync('database.json', JSON.stringify(database, null, 2));
    createLog(`Выбор сохранён`)
    res.sendStatus(200);
  }

})

//Сохранить команду
app.post('/saveTeam', (req, res) =>{
  const user_req = req.body.user;
  const user = database.users.find(item => item.id == user_req.id);
  createLog(`Пользователь ${user.first_name}(${user.username}) хочет сохранить свою команду`);

  if(user.team_changing == false){
    createLog(`Отказано: Пользователь ${user.first_name}(${user.username}) уже подтвердил состав своей команды`)
    res.sendStatus(201);
  }else{
    let teamCost = database.drivers.find(item => item.id == user.team.racer1).cost
    teamCost += database.drivers.find(item => item.id == user.team.racer2).cost
    teamCost += database.engines.find(item => item.id == user.team.engine).cost
    teamCost += database.pit_stops.find(item => item.id == user.team.pit_stop).cost
    teamCost += database.bridges.find(item => item.id == user.team.bridge).cost

    createLog(`Итоговая стоимость команды: $${teamCost}, баланс пользователя: ${user.money}`)

    if(user.money - teamCost < 0){
      createLog(`Ошибка! У пользователя недостаточно денег на балансе`)
      res.sendStatus(202);
    } else {
      user.money -= teamCost;
      user.team_changing = false;
      user.team_cost = teamCost;

      fs.writeFileSync('database.json', JSON.stringify(database, null, 2));
      createLog(`Команда пользователя сохранена`)
      res.sendStatus(200);
    }
  }
})

//Получить список кланов
app.post('/getClansList', (req, res) => {
  const user = req.body.user;

  const clans = database.clans
    .map(clan => ({
      name: clan.name,
      members: clan.members,
      photo: clan.photo,
      score: clan.score ?? 0
    }))
    .sort((a, b) => b.score - a.score);

  res.json({
    clans,
    isLeader: clans.some(clan => clan.members[0] === user.id)
  });
});

//Создать клан
app.post('/createClan', (req, res) =>{
  const user = req.body.user;
  const name = req.body.name;
  const photo = req.body.photo;
  createLog(`Пользователь ${user.first_name}(${user.username}) хочет создать клан`)

  if(database.users.find(item => item.id == user.id).creatingClan){
    const leaders = database.clans.map(item => item.members[0]);
    if(leaders.includes(user.id)){
     createLog(`Пользователь уже имеет свой клан`)
      res.sendStatus(201);
    } else {
      let id = 0;
      let ids = database.clans.map(item => item.id);
      if (ids.length != 0){
        ids.sort((a, b) => b - a);
        id = ids[0];
      }
      const data = {
        id : id + 1,
        name : name,
        photo : photo,
        members : [user.id],
        score : 0,
        invite_code : null,
        black_list : []
      }
      database.clans.push(data)
      database.users[database.users.findIndex(item => item.id == user.id)].clan = id + 1;
      fs.writeFileSync('database.json', JSON.stringify(database, null, 2));
     createLog(`Клан пользователя сохранён`)
      res.sendStatus(200);
    }
  } else {
   createLog(`Пользователь не может создавать кланы`)
    res.sendStatus(202);
  }
})

//Рейтинг игроков
app.post('/getUsersList', (req, res) =>{
  const data = {
    users : database.users.map( user => ({
      ids : user.id,
      first_names : user.first_name,
      photos : user.photo,
      usernames : user.username,
      scores : user.score,
      pps : user.private_profile
    }))
    .sort((a, b) => b.scores - a.scores)
  };
  res.json(data)
})

//Вступление в клан
app.post('/joinClan', (req, res) => {
  const user = req.body.user;
  const code = parseInt(req.body.code);

  createLog(`Пользователь ${user.first_name}(${user.username}) хочет вступить в клан`)
  const clan = database.clans.find(clan => parseInt(clan.invite_code) === code);

  if (!clan) {
   createLog(`Пользователь отправил несуществующий код`)
    return res.json(202);
  }

  const dbUser = database.users.find(item => item.id === user.id);
  if (!dbUser) {
    return res.sendStatus(404)
  }

  if (dbUser.clan !== null) {
   createLog(`Пользователь уже состоит в клане`)
    return res.json(201);
  }

  if (clan.black_list?.includes(user.id)) {
   createLog(`Пользователь в чёрном списке клана`)
    return res.json(203);
  }

  if(clan.members.length == 100){
   createLog(`Максимальное число участников клана`)
    return res.json(204);
  }

  clan.members.push(user.id);
  dbUser.clan = clan.id;

  fs.writeFileSync('database.json', JSON.stringify(database, null, 2));

 createLog(`Пользователь вступил в клан ${clan.name}`)
  res.json(clan.name);
});

// Выход из клана
app.post('/leaveClan', (req, res) => {
  const user = req.body.user;
  createLog(`Пользователь ${user.first_name}(${user.username}) хочет покинуть свой клан`)

  if (database.clans.some(clan => clan.members[0] === user.id)) {
   createLog(`Ошибка: пользователь является лидером`)
    res.sendStatus(201);
  } else {
    const dbUser = database.users.find(u => u.id === user.id);
    const clan = database.clans.find(c => c.id === dbUser.clan);
    const index = clan.members.indexOf(user.id);

    clan.members.splice(index, 1);
    dbUser.clan = null;

    fs.writeFileSync('database.json', JSON.stringify(database, null, 2));
   createLog(`Пользователь вышел из клана`)
    res.sendStatus(200);
  }
});

//Геттер для формы клана
app.post('/viewClan', (req, res) =>{
  const clan_name = req.body.clan_name;
  const clan = database.clans.find(item => item.name == clan_name);
  let data = {
    ...clan,
    members : []
  }
  for(let i = 0; i < clan.members.length; i++){
    const user = database.users.find(item => item.id == clan.members[i]);
    const user_send = {
      name : user.first_name,
      username : user.username,
      photo : user.photo,
      score : user.score
    }
    data.members.push(user_send)
  }
  res.json(data);
})

//Геттер для форма изменения клана
app.post('/editClanPage', (req, res) =>{
  const user = req.body.user;
  const clan = database.clans.find(item => item.members[0] == user.id);
  let data = {
    ...clan,
    members : []
  }
  for(let i = 0; i < clan.members.length; i++){
    const user_find = database.users.find(item => item.id == clan.members[i])
    const user_send = {
      id : user_find.id,
      first_name : user_find.first_name,
      last_name : user_find.last_name,
      username : user_find.username
    }
    data.members.push(user_send)
  }
  res.json(data);
})

//Поменять имя/фото клана
app.post('/changeClanNameOrPhoto', (req, res) =>{
  const name = req.body.name;
  const photo = req.body.photo;
  const user = req.body.user;

  if(photo != ""){
    database.clans.find(item => item.members[0] == user.id).photo = photo
    fs.writeFileSync('database.json', JSON.stringify(database, null, 2));
    createLog(`Данные клана ${database.clans.find(item => item.members[0] == user.id).name} обновлены`)
  }
  if(name != ""){
    database.clans.find(item => item.members[0] == user.id).name = name
    fs.writeFileSync('database.json', JSON.stringify(database, null, 2));
    createLog(`Данные клана ${database.clans.find(item => item.members[0] == user.id).name} обновлены`)
  }
  res.sendStatus(200)
})

//Функция генерации кода приглашения
function genCode() {
  return Math.floor(Math.random() * 100000000).toString().padStart(8, '0');
}

//Сгенерировать код приглашения в клан
app.post('/getInvCode', (req, res) =>{
  const user = req.body.user
  let code =  genCode();
  const codes = database.clans.map(item => item.invite_code)
  while (codes.includes(code)){
    code = genCode();
  }
  database.clans.find(item => item.members[0] == user.id).invite_code = code
  fs.writeFileSync('database.json', JSON.stringify(database, null, 2));
  createLog(`Сгенерирован код приглашения для клана: ${database.clans.find(item => item.members[0] == user.id).name}`)
  res.json(code);
})

//Бан/кик игрока в клане
app.post('/banKickUserFromClan', (req, res) => {
  const user = req.body.user;
  const kick = req.body.kick;

  createLog(`Выгоняем/Баним игрока ${user} из клана`)
  const userObj = database.users.find(u => u.id == user);
  if (!userObj || !userObj.clan) {
    return res.sendStatus(400);
  }

  const clan = database.clans.find(c => c.id == userObj.clan);
  if (!clan) {
    return res.sendStatus(400);
  }

  clan.members = clan.members.filter(id => id !== user);
  if (!kick) {
    clan.black_list.push(user);
   createLog(`Пользователя забанили в клане`)
  } else {
   createLog(`Пользователя кикнули из клана`)
  }
  userObj.clan = null;

  fs.writeFileSync('database.json', JSON.stringify(database, null, 2));
  res.sendStatus(200);
});

//Удалить клан
app.post('/delClan', (req, res) =>{
  const user = req.body.user;
  const cid = database.clans.findIndex(item => item.members[0] == user.id)
  createLog(`Пользователь ${user.first_name}(${user.username}) хочет удалить свой клан ${database.clans[cid].name}`)
  database.clans.splice(cid, 1);
  database.users.find(item => item.id == user.id).clan = null;

  fs.writeFileSync('database.json', JSON.stringify(database, null, 2));
 createLog(`Клан успешно удалён!`)
  res.sendStatus(200);
})

//Проверка на админа
function isAdmin(user){ //true = admin
  let admins = []
  database.users.forEach(u => {
    if(u.admin){
      admins.push(u.id)
    }
  })
  return admins.includes(user.id);
}

//Получить БД кэфов для админ панели
app.post('/getDBCoefsForAP', (req, res) =>{
  const choise = req.body.choice;
  const user = req.body.user;

  if(!isAdmin(user)){
    createLog(`Пользователь ${user.first_name}(${user.id}) попытался получить БД коэффицентов без админских прав!`)
    res.sendStatus(300);
    return
  }

  let data = {}
  if(choise == 'drivers'){
    data = {
      database : database.drivers.map(item => item.name),
      adminTools : database.coefficients.drivers.map(item => item.event)
    }
    res.json(data);
  }
  if (choise == 'engines'){
    data = {
      database : database.engines.map(item => item.name),
      adminTools : database.coefficients.engines.map(item => item.event)
    }
    res.json(data);
  }
  if (choise == 'pit_stops'){
    data = {
      database : database.pit_stops.map(item => item.name),
      adminTools : database.coefficients.pit_stops.map(item => item.event)
    }
    res.json(data);
  }
  if (choise == 'bridges'){
    data = {
      database : database.bridges.map(item => item.name),
      adminTools : database.coefficients.bridges.map(item => item.event)
    }
    res.json(data);
  }
})

//Сохранить результаты гонок
app.post('/saveRaceResult', (req, res) => {
  const editions = req.body.editions;
  const user = req.body.user;
  const coefficients = database.coefficients;
  const fetches = ['drivers', 'engines', 'pit_stops', 'bridges'];

  if(!isAdmin(user)){
    createLog(`Пользователь ${user.first_name}(${user.id}) попытался сохранить результаты гонок без админских прав!`)
    res.sendStatus(300);
    return
  }

  createLog(`Попытка сохранить результаты гонок`)

  createLog(`Сохраняем изменения`)
  database.last_editions = editions;
  fs.writeFileSync('database.json', JSON.stringify(database, null, 2));

  if (Object.keys(database.race_results).length != 0) {
    createLog(`Ошибка: результаты уже сохранены`)
    return res.sendStatus(201);
  }

  const req_keys = Object.keys(editions);
  fetches.forEach(position => {
    if(!req_keys.includes(position)){
      createLog(`Ошибка: В результатах получены не все составляющие команды`)
      return res.sendStatus(202);
    }
  })

  // Маппинг категорий к таблицам БД
  const entityTables = {
    drivers: database.drivers,
    engines: database.engines,
    pit_stops: database.pit_stops,
    bridges: database.bridges
  };

  const result = {
    drivers: [],
    engines: [],
    pit_stops: [],
    bridges: []
  };

  createLog('Начинаем подсчёт очков по всем категориям')
  // Подсчёт очков
  Object.keys(editions).forEach(category => {
    editions[category].forEach(entry => {
      const { name, event, number } = entry;

      const entity = entityTables[category].find(e => e.name === name);
      if (!entity) return;

      const coef = coefficients[category].find(c => c.event === event);
      if (!coef) return;

      const points = coef.points * number;

      const existing = result[category].find(e => e.id === entity.id);

      if (existing) {
        existing.score += points;
      } else {
        result[category].push({
          id: entity.id,
          score: points
        });
      }
    });
  });

  createLog('Проверяем заполненность результатов')

  let uniqueNames = new Set(editions.drivers.map(d => d.name));
  if(database.drivers.length != uniqueNames.size){
    createLog(`Ошибка: Не заполнены все позиции гонщиков (Отправлено позиций: ${uniqueNames.size}, в БД позиций: ${database.drivers.length})`)
    return res.sendStatus(203)
  }

  uniqueNames = new Set(editions.engines.map(d => d.name));
  if(database.engines.length != uniqueNames.size){
    createLog(`Ошибка: Не заполнены все позиции двигателей (Отправлено позиций: ${uniqueNames.size}), в БД позиций: ${database.engines.length})`)
    return res.sendStatus(204)
  }

  uniqueNames = new Set(editions.pit_stops.map(d => d.name));
  if(database.pit_stops.length != uniqueNames.size){
    createLog(`Ошибка: Не заполнены все позиции пит стопов (Отправлено позиций: ${uniqueNames.size}), в БД позиций: ${database.pit_stops.length})`)
    return res.sendStatus(205)
  }

  uniqueNames = new Set(editions.bridges.map(d => d.name));
  if(database.bridges.length != uniqueNames.size){
    createLog(`Ошибка: Не заполнены все позиции мостиков (Отправлено позиций: ${uniqueNames.size}), в БД позиций: ${database.bridges.length})`)
    return res.sendStatus(206)
  }

  database.race_results = result;
  fs.writeFileSync('database.json', JSON.stringify(database, null, 2));
  createLog(`Сохранены результаты гонок в базу race_results`)

  createLog(`Подсчёт очков закончен, сохраняем БД с новыми результатами, без зачисления очков`)
  saveDB();
  createLog('Заносим результаты позиций в их принесённые очки')

  createLog('Заносим гонищков')
  database.drivers.forEach(driver => {
    try{
      driver.points.push(database.race_results.drivers.find(item => item.id == driver.id).score)
    } catch(err){
      console.log(`Не удалось сохранить принесённые очки для ${driver.name}: ${err.name}`)
    }
  })

  createLog('Заносим двигатели')
  database.engines.forEach(engine => {
    try{
        engine.points.push(database.race_results.engines.find(item => item.id == engine.id).score)
    } catch(err){
        console.log(`Не удалось сохранить принесённые очки для ${engine.name}: ${err.name}`)
    }
  })

  createLog('Заносим пит стопы')
  database.pit_stops.forEach(pit_stop => {
    try{
        pit_stop.points.push(database.race_results.pit_stops.find(item => item.id == pit_stop.id).score)
    } catch(err){
        console.log(`Не удалось сохранить принесённые очки для ${pit_stop.name}: ${err.name}`)
    }
  })

  createLog('Заносим мостики')
  database.bridges.forEach(bridge => {
    try{
        bridge.points.push(database.race_results.bridges.find(item => item.id == bridge.id).score)
    } catch(err){
        console.log(`Не удалось сохранить принесённые очки для ${bridge.name}: ${err.name}`)
    }
  })

  createLog('Начисляем очки игрокам')

  database.users.forEach( user => {
    if(!user.team_changing){
      const driver1 = parseInt(database.race_results.drivers.find(item => item.id == user.team.racer1).score)
      const driver2 = parseInt(database.race_results.drivers.find(item => item.id == user.team.racer2).score)
      const engine = parseInt(database.race_results.engines.find(item => item.id == user.team.engine).score)
      const pit_stop = parseInt(database.race_results.pit_stops.find(item => item.id == user.team.pit_stop).score)
      const bridge = parseInt(database.race_results.bridges.find(item => item.id == user.team.bridge).score)

      const total = driver1 + driver2 + engine + pit_stop + bridge;
      user.score += total;

      if(total > 0){
        user.money += total * score_to_money;
        createLog(`Игрок ${user.first_name}(${user.username}) получает ${total} очков, и ${total * score_to_money} млн $ на баланс`)
      } else {
        createLog(`Игрок ${user.first_name}(${user.username}) получает ${total} очков, и не получает денег на баланс`)
      }
      if(user.clan != null){
        database.clans.find(item => item.id == user.clan).score += total
        createLog(`Клан ${database.clans.find(item => item.id == user.clan).name} получает ${total} очков`)
      }
    } else {
      createLog(`Игрок ${user.first_name}(${user.username}) не получает очков, так как не подтвердил состав команды`)
    }
  })
  createLog(`Результаты гонок сохранены`)
  fs.writeFileSync('database.json', JSON.stringify(database, null, 2));
});

//Получить БД игроков для выдачи прав на создание клана
app.post('/getUsersCCDB', (req, res) =>{
  const user = req.body.user;
  if(!isAdmin(user)){
    createLog(`Пользователь ${user.first_name}(${user.id}) попытался получить БД игроков для выадчи прав на создание клана без админских прав!`)
    res.sendStatus(300);
    return
  }

  let data = {
    username: [],
    clanCreating: []
  };
  database.users.forEach(user => {
    data.username.push(user.username);
    data.clanCreating.push(!!user.creatingClan);
  });
  res.json(data)
})

//Выдать/Забрать права на создание клана
app.post('/giveCCRights', (req, res) =>{
  const username = req.body.username;
  const choise = req.body.choise;
  const user = req.body.user;
  if(!isAdmin(user)){
    createLog(`Пользователь ${user.first_name}(${user.id}) попытался выдать/забрать права на создание клана без админских прав!`)
    res.sendStatus(300);
    return
  }

  if(choise){
    database.users.find(item => item.username === username).creatingClan = true;
    createLog(`Пользователю ${username} выданы права на создание клана`)
  } else {
    const user = database.users.find(item => item.username === username)
    user.creatingClan = false;
    const clanIndex = database.clans.findIndex(item => item.members[0] === user.id)

    if(clanIndex != -1){
      database.clans[clanIndex].members.forEach(member => {
        database.users.find(item => item.id === member).clan = null;
      })
      database.clans.splice(clanIndex, 1);
    }
   createLog(`У пользователя ${username} отняты права на создание клана. Если у пользователя был клан, то он был удалён`)
  }

  fs.writeFileSync('database.json', JSON.stringify(database, null, 2));
  res.sendStatus(200);
})

//Начать новую гонку
app.post('/nextRace', async (req, res) =>{
  const rid = database.race_id
  const user = req.body.user;
  if(!isAdmin(user)){
    createLog(`Пользователь ${user.first_name}(${user.id}) попытался зайти в админ панель без админских прав!`)
    res.sendStatus(300);
    return
  }

  createLog(`Начало новой гонки`)

  if(rid % 3 == 0){
    createLog(`Очистка команд пользователей, т.к. прошло 3 гонки`)
    for (const user of database.users) {
      user.team = {
        racer1 : null,
        racer2 : null,
        engine : null,
        pit_stop : null,
        bridge : null
      }
      if(!user.team_changing){
        user.money += 100000000
      }
      user.team_changing = true
      user.team_cost = 0

      try {
        const result = await sendMessage(user.id, 'Привет! Пришло время создать новый состав с обновленным бюджетом под очередные три гонки сезона!');

        if (!result.ok) {
          createLog(`Ошибка отправки сообщения пользователю ${user.first_name}(${user.username}) о 3-х гонках в момент создания сообщения`);
        }

      } catch (error) {
        createLog(`Ошибка отправки сообщения пользователю ${user.first_name}(${user.username}) о 3-х гонках: ${error}`);
      }
    }
  }

  //Обнуление результатов
  database.race_results = {}
  database.race_id += 1;

  //Сброс ограничения очков в мини-играх
  database.users.forEach(user => {
    user.minigames.raceGame.lastScore = 0;
  })

 createLog(`Новая гонка начата`)
  fs.writeFileSync('database.json', JSON.stringify(database, null, 2));
  res.sendStatus(200);
})

//Получить БД игроков для выдачи прав админа
app.post('/getUsersARDB', (req, res) =>{
  const user = req.body.user;
  if(!isAdmin(user)){
    createLog(`Пользователь ${user.first_name}(${user.id}) попытался получить БД для выдачи админских прав без админских прав!`)
    res.sendStatus(300);
    return
  }
  let data = {
    username: []
  };
  database.users.forEach(user => {
    if(user.admin){
      data.username.push(user.username);
    }
  });
  res.json(data)
})

//Выдать/Забрать права админа
app.post('/giveAdminRights', (req, res) =>{
  const username = req.body.username;
  const choise = req.body.choise;
  const user = req.body.user;
  if(!isAdmin(user)){
    createLog(`Пользователь ${user.first_name}(${user.id}) попытался забрать/выдать админские права без админских прав!`)
    res.sendStatus(300);
    return
  }

  if(choise){
    database.users.find(item => item.username === username).admin = true;
    createLog(`Пользователю ${username} выданы права админа`)
  } else {
    database.users.find(item => item.username === username).admin = false;
    createLog(`У пользователя ${username} отняты права админа`)
  }

  fs.writeFileSync('database.json', JSON.stringify(database, null, 2));
  res.sendStatus(200);
})

//Запрос БД для смены цен
app.post('/getDBPrices', (req, res) =>{
  const choise = req.body.choice;
  const user = req.body.user;
  if(!isAdmin(user)){
    createLog(`Пользователь ${user.first_name}(${user.id}) попытался получить БД для смены цен без админских прав!`)
    res.sendStatus(300);
    return
  }

  let data = {}
  if(choise == 'drivers'){
    data = {
      database : database.drivers.map(item => item.name),
      price : database.drivers.map(item => item.cost)
    }
    res.json(data);
  }
  if (choise == 'engines'){
    data = {
      database : database.engines.map(item => item.name),
      price : database.engines.map(item => item.cost)
    }
    res.json(data);
  }
  if (choise == 'pit_stops'){
    data = {
      database : database.pit_stops.map(item => item.name),
      price : database.pit_stops.map(item => item.cost)
    }
    res.json(data);
  }
  if (choise == 'bridges'){
    data = {
      database : database.bridges.map(item => item.name),
      price : database.bridges.map(item => item.cost)
    }
    res.json(data);
  }
})

//Смена цен
app.post('/saveNewPrices', (req, res) =>{
  const editions = req.body.editions;
  const user = req.body.user;
  if(!isAdmin(user)){
    createLog(`Пользователь ${user.first_name}(${user.id}) попытался сменить цены без админских прав!`)
    res.sendStatus(300);
    return
  }

  createLog(`Попытка сохранить новые цены`)

  if (!editions || typeof editions !== 'object') {
    res.sendStatus(400);
    return;
  }

  const map = {
    drivers: 'drivers',
    engines: 'engines',
    pit_stops: 'pit_stops',
    bridges: 'bridges'
  };

  let updated = 0;

  Object.keys(editions).forEach(category => {
    const dbKey = map[category];
    if (!dbKey || !database[dbKey]) return;

    editions[category].forEach(edit => {
      const { name, cost } = edit;
      if (!name || typeof cost !== 'number') return;

      const item = database[dbKey].find(i => i.name === name);
      if (!item) {
       createLog(`Не найден пункт "${name}" в ${category}`)
        return;
      }

     createLog(`Изменение цены: ${category} | ${name}: ${item.cost} → ${cost}`)

      item.cost = cost;
      updated++;
    });
  });

  if (updated === 0) {
   createLog(`Нет изменений для сохранения`)
    res.sendStatus(204);
    return;
  }

  fs.writeFileSync('database.json', JSON.stringify(database, null, 2));
 createLog(`Цены сохранены. Обновлено пунктов: ${updated}`)
  res.sendStatus(200);
});

//Проверка на админа
app.post('/checkAdmin', (req, res) =>{
  const user = req.body.user
  if(isAdmin(user)){
    res.sendStatus(200)
  } else {
    res.sendStatus(201)
  }
})

//Гонки мини-игра
app.post('/get_RG_data', (req, res) => {
  const user_req = req.body.user;
  const user = database.users.find(u => u.id == user_req.id)

  const data = {
    score : user.minigames.raceGame.commonScore,
    toConvert : (1000 - user.minigames.raceGame.lastScore)
  }

  res.json(data)
});

//Рейтинг игроков в мини-игре гонки
app.post('/Rating_RaceGame', (req, res) =>{
  const data = {
    users : database.users.map( user => ({
      first_names : user.first_name,
      photos : user.photo,
      usernames : user.username,
      scores : user.minigames.raceGame.commonScore
    }))
    .sort((a, b) => b.scores - a.scores)
  };
  res.json(data)
})

//Обновить счёт для Гонки мини-игра
app.post('/get_score_RG', (req, res) => {
  const user_req = req.body.user;
  const score = req.body.score;
  const user = database.users.find(u => u.id == user_req.id)
  createLog(`Пользователь ${user.first_name}(${user.username}) заработал в мини-игре гонки ${score} баллов`)

  user.minigames.raceGame.commonScore += score

  if((1000 - user.minigames.raceGame.lastScore) > score){
    user.minigames.raceGame.lastScore += score
    user.money += score * 1000

    fs.writeFileSync('database.json', JSON.stringify(database, null, 2));
    res.sendStatus(200);
  } else {
    user.money += (1000 - user.minigames.raceGame.lastScore) * 1000
    user.minigames.raceGame.lastScore = 1000

    fs.writeFileSync('database.json', JSON.stringify(database, null, 2));
    res.sendStatus(201);
  }
});

//Парсинг времени из стринга в нормальный вид
function timeToMs(timeStr) {
  if (!timeStr || timeStr === null || timeStr === undefined || timeStr === '') {
    return Infinity;
  }

  const parts = timeStr.split(':');
  const minutes = parseInt(parts[0]) || 0;
  const seconds = parseInt(parts[1]) || 0;
  const milliseconds = parseInt(parts[2]) || 0;
  return minutes * 60000 + seconds * 1000 + milliseconds;
}

// Рейтинг игроков в мини-игре пит-стоп
app.post('/Rating_RepairGame', (req, res) => {
  const data = {
    users: database.users
      .map(user => ({
        first_names: user.first_name,
        photos: user.photo,
        usernames: user.username,
        scores: user.minigames?.repairGame?.bestScore || null
      }))
      .sort((a, b) => {
        const aMs = timeToMs(a.scores);
        const bMs = timeToMs(b.scores);
        return aMs - bMs;
      })
  };
  res.json(data);
});

//Получить данные пользователя из мини игры пит-стоп
app.post('/get_time_repairGame', (req, res) => {
  const user_req = req.body.user;
  res.json(database.users.find(u => u.id == user_req.id).minigames.repairGame);
});

//Обновить счёт для пит-стоп мини-игра
app.post('/update_time_repairGame', (req, res) => {
  const user_req = req.body.user;
  const time = req.body.time;
  const user = database.users.find(u => u.id == user_req.id)
  createLog(`Пользователь ${user.first_name}(${user.username}) завершил мини-игру пит-стоп за время: ${time}`)

  const userGame = user.minigames.repairGame
  if (userGame.lastScore == null){
    userGame.lastScore = time
    userGame.bestScore = time
  } else {
    userGame.lastScore = time
    const last = timeToMs(time)
    const best = timeToMs(userGame.bestScore)
    if(last < best){
      userGame.bestScore = time;
    }
  }

  fs.writeFileSync('database.json', JSON.stringify(database, null, 2));
  res.sendStatus(200);
});

app.post('/sendmsg_fromadmin', async (req, res) =>{
  const message = req.body.message
  const user = req.body.user;
  if(!isAdmin(user)){
    createLog(`Пользователь ${user.first_name}(${user.id}) попытался разослать сообщение без админских прав!`)
    res.sendStatus(300);
    return
  }
  createLog(`Рассылка кастомного сообщения: ${message}`)

  for (const user of database.users) {
    try {
      const result = await sendMessage(user.id, message);

      if (!result.ok) {
        createLog(`Ошибка отправки сообщения пользователю ${user.first_name}(${user.username}) админского сообщения`);
      }

    } catch (error) {
      createLog(`Ошибка отправки сообщения пользователю ${user.first_name}(${user.username}) админского сообщения: ${error}`);
    }
  }

  res.sendStatus(200);
})

//Форматированеи времени в красивый вид до тысчных мс 
function formatDateTime(date) {
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();

  return `${hours}:${minutes}, ${day}.${month}.${year}`;
}

//получение сообщения из поддержки (заброшено)
app.post('/get_support_message', async (req, res) =>{
  const message = req.body.message
  const req_user = req.body.user;

  createLog(`Пользователь ${req_user.first_name}(${req_user.username}) написал сообщение в поддержку: ${message}`)

  let admins = []
  database.users.forEach(u => {
    if(u.admin){
      admins.push(u.id)
    }
  })

  if(admins.includes(req_user.id)){
    createLog('Ошибка! Админ не может писать в поддержку!')
    res.sendStatus(201);
    return
  }

  const chat = database.support.find(item => item.id == req_user.id)
  if(chat == undefined){
    database.support.push({
      id : req_user.id,
      username : database.users.find(item => item.id == req_user.id).username,
      history : [
        {
          admin : false,
          message : message,
          time : formatDateTime(new Date())
        }
      ]
    })
  } else {
    const data = {
      admin : false,
      message : message,
      time : formatDateTime(new Date())
    }
    chat.history.push(data)
  }

  for (const admin of admins) {
    try {
      const result = await sendMessage(admin, 'В поддержку пришло новое сообщение!');

      if (!result.ok) {
        createLog(`Ошибка отправки сообщения админу ${admin.first_name}(${admin.username}) о приходе сообщения в поддержку`);
      }

    } catch (error) {
      createLog(`Ошибка отправки сообщения админу ${admin.first_name}(${admin.username}) о приходе сообщения в поддержку: ${error}`);
    }
  }

  fs.writeFileSync('database.json', JSON.stringify(database, null, 2));
  res.sendStatus(200);
})

//Получение БД чатов (заброшено)
app.post('/getChatsList', async (req, res) =>{
  const user = req.body.user;
  if(!isAdmin(user)){
    createLog(`Пользователь ${user.first_name}(${user.id}) попытался получить БД чатов без админских прав!`)
    res.sendStatus(300);
    return
  }

  let chats = []
  database.support.forEach(chat => {
    chats.push({
      id : chat.id,
      username : database.users.find(item => item.id == chat.id).username,
      photo : database.users.find(item => item.id == chat.id).photo
    })
  })

  res.json(chats)
})

//Получение конкретного чата для админа (заброшено)
app.post('/getChatFromAdmin', async (req, res) =>{
  const user = req.body.user;
  const polzovatel = req.body.polzovatel
  if(!isAdmin(user)){
    createLog(`Пользователь ${user.first_name}(${user.id}) попытался получить конкретный чат без админских прав!`)
    res.sendStatus(300);
    return
  }

  const chat = database.support.find(item => item.id == parseInt(polzovatel))
  res.json(chat)
})

//Получение конкретного чата для пользователя (заброшено)
app.post('/getChatFromUser', async (req, res) =>{
  const user = req.body.user;
  const chat = database.support.find(item => item.id == user.id)
  res.json(chat)
})

//Отправка сообщение от админа пользователю (заброшено)
app.post('/send_support_message_from_admin', async (req, res) =>{
  const message = req.body.message
  const to_user = parseInt(req.body.to_user);
  const from_admin = req.body.from_admin;

  let admins = []
  database.users.forEach(u => {
    if(u.admin){
      admins.push(u.id)
    }
  })

  if(!admins.includes(from_admin.id)){
    createLog(`Пользователь ${from_admin.username} пытался ответить в поддержку без прав админа!`)
    res.sendStatus(201);
    return
  }

  createLog(`Админ ${from_admin.username}(${from_admin.id}) ответил пользователю ${database.users.find(item => item.id == to_user).username}`)

  const chat = database.support.find(item => item.id == to_user)
  const data = {
    admin : true,
    message : message,
    time : formatDateTime(new Date())
  }
  chat.history.push(data)

  fs.writeFileSync('database.json', JSON.stringify(database, null, 2));
  res.sendStatus(200);
})

//Изменить настройку приватности
app.post('/changePrivateSettings', async (req, res) =>{
  const user_req = req.body.user;
  const user = database.users.find(item => item.id == user_req.id)
  if(user.private_profile){
    user.private_profile = false
  } else {
    user.private_profile = true
  }
  createLog(`Пользователь ${user.username} сменил приватность профиля`)
  fs.writeFileSync('database.json', JSON.stringify(database, null, 2));
  res.sendStatus(200);
})


function getItem(arr, id) {
  const item = arr.find(i => i.id == id);
  return item ? {
    name: item.name,
    photo: item.photo
  } : null;
}

//Получение профиля игрока глобал
app.post('/getUserProfile', (req, res) =>{
  const uid = req.body.user; req.body.user;
  const user_sender = database.users.find(item => item.id == req.body.user_sender.id)
  const user_db = database.users.find(item => item.id == uid)
  const clan = database.clans.find(item => item.id == user_db.clan);

  createLog(`Пользователь ${user_sender.first_name}(${user_sender.username}) хочет посмотреть профиль игрока ${user_db.first_name}(${user_db.username})`)

  const data = {
    name : user_db.first_name,
    username : user_db.username,
    score : user_db.score,
    photo: user_db.photo,
    money : user_db.money,
    team_cost : user_db.team_cost,
    clan: clan ? {
      name: clan.name,
      photo: clan.photo,
      score: clan.score,
      members: clan.members.length
    } : null,
    team: {
      racer1: getItem(database.drivers, user_db.team.racer1),
      racer2: getItem(database.drivers, user_db.team.racer2),
      engine: getItem(database.engines, user_db.team.engine),
      pit_stop: getItem(database.pit_stops, user_db.team.pit_stop),
      bridge: getItem(database.bridges, user_db.team.bridge)
    }
  }
  res.json(data);
});

//Получение пунктов категорий статистики
app.post('/getStatPunkts', (req, res) =>{
  const category = req.body.category;
  res.json(database[category]);
});

//Получение статистика
app.post('/getStatProfile', (req, res) =>{
  const user_req = req.body.user;
  const category = req.body.category;
  const element = req.body.element;
  const user = database.users.find(item => item.id == user_req.id)

  createLog(`Пользователь ${user.first_name}(${user.username}) хочет посмотреть статистику: ${element}, из категории: ${category}`);

  const data = {
    events: [],
    numbers: [],
    points: []
  };

  database.last_editions[category].filter(item => item.name === element).forEach(item => {
    const eventInfo = database.coefficients[category].find(e => e.event === item.event);

    data.events.push(item.event);
    data.numbers.push(item.number);
    data.points.push((eventInfo.points) * item.number);
  });

  res.json(data);
});

//Получение спика дат для логов
app.post('/getLogsDates', (req, res) =>{
  const user = req.body.user;
  if(!isAdmin(user)){
    createLog(`Пользователь ${user.first_name}(${user.id}) попытался получить даты логов без админских прав!`)
    res.sendStatus(300);
    return
  }

  const result = {
    lvl1: []
  };

  const queue = [{
    path: path.join(__dirname, 'logs'),
    level: 1,
    parent: null
  }];

  while (queue.length > 0) {
    const current = queue.shift();

    const items = fs.readdirSync(current.path, { withFileTypes: true });

    const folders = items.filter(item => item.isDirectory());
    const files = items.filter(item => item.isFile());

    if (folders.length > 0) {
      const folderNames = folders.map(folder => folder.name);

      if (current.level === 1) {
        result.lvl1 = folderNames;
      } else {
        if (!result[`lvl${current.level}`]) {
          result[`lvl${current.level}`] = [];
        }

        result[`lvl${current.level}`].push({
          parent: current.parent,
          folders: folderNames
        });
      }

      for (const folder of folders) {
        queue.push({
          path: path.join(current.path, folder.name),
          level: current.level + 1,
          parent: folder.name
        });
      }
    }

    else if (files.length > 0) {
      const fileNames = files.map(file => file.name);

      if (!result[`lvl${current.level}`]) {
        result[`lvl${current.level}`] = [];
      }

      result[`lvl${current.level}`].push({
        parent: current.parent,
        documents: fileNames
      });
    }
  }

  res.json(result);
});

//Получение текста лога
app.post('/getLogText', (req, res) => {
  const user = req.body.user;

  if(!isAdmin(user)){
    createLog(`Пользователь ${user.first_name}(${user.id}) попытался получить даты логов без админских прав!`)
    res.sendStatus(300);
    return
  }

  const { year, month, day } = req.body;

  try {

    const filePath = path.resolve(logDir, year, month, day);

    if (!filePath.startsWith(path.resolve(logDir))) {
      return res.sendStatus(403)
    }

    if (!fs.existsSync(filePath)) {
      return res.sendStatus(404)
    }

    const text = fs.readFileSync(filePath, 'utf8');
    res.json(text);

  } catch (err) {

    console.error(err);
    res.sendStatus(500)

  }

});
