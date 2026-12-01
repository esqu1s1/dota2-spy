const express = require("express");
const http = require("http");
const path = require("path");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*", methods: ["GET", "POST"] }
});

app.use(express.static(path.join(__dirname, "public")));

const ITEMS = [
  { name: "Black King Bar (BKB)", cost: "4050", tip: "Даёт невосприимчивость к эффектам и сопротивление магии." },
  { name: "Blink Dagger", cost: "2250", tip: "Мгновенная телепортация на 1200 единиц." },
  { name: "Magic Wand", cost: "450", tip: "Накапливает заряды от заклинаний врагов рядом." },
  { name: "Hand of Midas", cost: "2200", tip: "Превращает крипа в золото и дополнительный опыт." },
  { name: "Radiance", cost: "4700", tip: "Выжигает врагов вокруг владельца и даёт уклонение." },
  { name: "Aghanim's Scepter", cost: "4200", tip: "Улучшает существующую способность или даёт новую." },
  { name: "Aghanim's Shard", cost: "1400", tip: "Недорогое улучшение способности, доступное с 15-й минуты." },
  { name: "Boots of Travel", cost: "2500", tip: "Сапог с телепортацией к союзным юнитам и постройкам." },
  { name: "Power Treads", cost: "1400", tip: "Сапог с переключением атрибутов (сила/ловкость/интеллект)." },
  { name: "Phase Boots", cost: "1500", tip: "Сапог с активным ускорением и прохождением сквозь юнитов." },
  { name: "Arcane Boots", cost: "1400", tip: "Сапог, восстанавливающий ману союзникам вокруг." },
  { name: "Force Staff", cost: "2200", tip: "Толкает цель в направлении её взгляда." },
  { name: "Eul's Scepter of Divinity", cost: "2625", tip: "Поднимает цель в ветер в неуязвимости на 2.5 сек." },
  { name: "Glimmer Cape", cost: "2150", tip: "Делает цель невидимой и даёт барьер от магического урона." },
  { name: "Ghost Scepter", cost: "1500", tip: "Даёт бесплотность: защита от физ. атак, но больше урона от магии." },
  { name: "Shiva's Guard", cost: "5175", tip: "Броня и ледяная волна, замедляющая врагов." },
  { name: "Divine Rapier", cost: "5600", tip: "Огромный урон или усиление заклинаний, выпадает при смерти." },
  { name: "Manta Style", cost: "4650", tip: "Создаёт 2 иллюзии и развеивает негативные эффекты." },
  { name: "Heart of Tarrasque", cost: "5200", tip: "Огромный запас здоровья и мощная регенерация." },
  { name: "Aeon Disk", cost: "3000", tip: "Спасает от смертельного прокаста при падении HP ниже 70%." },
  { name: "Blade Mail", cost: "2100", tip: "Возвращает получаемый урон обратно атакующему." },
  { name: "Orchid Malevolence", cost: "3275", tip: "Накладывает безмолвие и наносит дополнительный урон в конце." },
  { name: "Bloodthorn", cost: "6625", tip: "Улучшенное безмолвие с гарантированными критами по цели." },
  { name: "Scythe of Vyse (Hex)", cost: "5200", tip: "Превращает врага в безобидное животное." },
  { name: "Refresher Orb", cost: "5000", tip: "Мгновенно сбрасывает перезарядку всех способностей и предметов." },
  { name: "Linken's Sphere", cost: "4800", tip: "Блокирует одно направленное вражеское заклинание." },
  { name: "Lotus Orb", cost: "3850", tip: "Отражает направленные заклинания обратно во врага." },
  { name: "Assault Cuirass", cost: "5125", tip: "Аура скорости атаки и брони союзникам, минус броня врагам." },
  { name: "Daedalus", cost: "5150", tip: "Даёт мощные критические удары с атаки." },
  { name: "Monkey King Bar (MKB)", cost: "4700", tip: "Позволяет не промахиваться по целям с уклонением." },
  { name: "Butterfly", cost: "5450", tip: "Ловкость, скорость атаки и высокий шанс уклонения." },
  { name: "Satanic", cost: "5050", tip: "Огромный вампиризм при активации, позволяющий отхилиться за пару ударов." },
  { name: "Eye of Skadi", cost: "5300", tip: "Все атрибуты и замедление атаки/передвижения/лечения врага." },
  { name: "Desolator", cost: "3500", tip: "Снижает броню врага при атаке, отлично ломает вышки." },
  { name: "Battle Fury", cost: "4100", tip: "Прорубающий урон по области для быстрого фарма крипов." },
  { name: "Mask of Madness", cost: "1900", tip: "Сильно ускоряет атаку и вампиризм, но накладывает безмолвие на себя." },
  { name: "Armlet of Mordiggian", cost: "2500", tip: "При включении даёт силу и урон, но постепенно отнимает здоровье." },
  { name: "Smoke of Deceit", cost: "50", tip: "Расходник из лавки для невидимого ганга всей командой." },
  { name: "Observer & Sentry Ward", cost: "0 / 50", tip: "Расходники для обзора карты и поиска невидимок." }
];

const rooms = new Map();

function makeCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  do {
    code = "";
    for (let i = 0; i < 4; i++) code += chars[Math.floor(Math.random() * chars.length)];
  } while (rooms.has(code));
  return code;
}

function sendPersonalizedState(room) {
  for (const player of room.players) {
    const isSpy = room.spyId === player.id;
    const payload = {
      code: room.code,
      round: room.round,
      phase: room.phase,
      hostId: room.hostId,
      players: room.players.map((p) => ({
        id: p.id,
        name: p.name,
        score: p.score
      })),
      starterName: room.starterName,
      endTime: room.endTime,
      votes: room.votes,
      resultInfo: room.resultInfo,
      role: room.phase === "game"
        ? (isSpy ? { isSpy: true } : { isSpy: false, item: room.item })
        : null,
      revealedItem: room.phase === "result" ? room.item : null,
      revealedSpyName: room.phase === "result"
        ? (room.players.find((p) => p.id === room.spyId)?.name || "Неизвестно")
        : null
    };
    io.to(player.id).emit("state", payload);
  }
}

function evaluateVotes(room) {
  const counts = {};
  Object.values(room.votes).forEach((tid) => {
    counts[tid] = (counts[tid] || 0) + 1;
  });

  let maxVotes = 0;
  let leaders = [];
  Object.entries(counts).forEach(([tid, cnt]) => {
    if (cnt > maxVotes) {
      maxVotes = cnt;
      leaders = [tid];
    } else if (cnt === maxVotes) {
      leaders.push(tid);
    }
  });

  const spyPlayer = room.players.find((p) => p.id === room.spyId);
  const caught = leaders.length === 1 && leaders[0] === room.spyId;

  if (caught) {
    room.players.forEach((p) => {
      if (p.id !== room.spyId) p.score += 1;
    });
    room.resultInfo = {
      title: "ПОБЕДА МИРНЫХ!",
      desc: `Вы вычислили шпиона (${spyPlayer ? spyPlayer.name : ""})! Всем мирным +1 очко.`
    };
  } else {
    if (spyPlayer) spyPlayer.score += 2;
    room.resultInfo = {
      title: "ПОБЕДА ШПИОНА!",
      desc: leaders.length !== 1
        ? "Голоса разделились — ничья! Шпион ушёл безнаказанным (+2 очка)."
        : `Вы выбрали не того игрока! Шпион (${spyPlayer ? spyPlayer.name : ""}) получает +2 очка.`
    };
  }

  room.phase = "result";
  if (room.timer) clearTimeout(room.timer);
  sendPersonalizedState(room);
}

io.on("connection", (socket) => {
  socket.on("create_room", ({ name }) => {
    const cleanName = String(name || "").trim().slice(0, 18);
    if (!cleanName) return socket.emit("err", "Введите никнейм.");

    const code = makeCode();
    const room = {
      code,
      round: 0,
      phase: "lobby",
      hostId: socket.id,
      players: [{ id: socket.id, name: cleanName, score: 0 }],
      spyId: null,
      item: null,
      starterName: "",
      endTime: 0,
      votes: {},
      usedItems: [],
      resultInfo: null,
      timer: null
    };

    rooms.set(code, room);
    socket.join(code);
    sendPersonalizedState(room);
  });

  socket.on("join_room", ({ code, name }) => {
    const cleanCode = String(code || "").trim().toUpperCase();
    const cleanName = String(name || "").trim().slice(0, 18);
    if (!cleanName) return socket.emit("err", "Введите никнейм.");

    const room = rooms.get(cleanCode);
    if (!room) return socket.emit("err", "Комната с таким кодом не найдена.");
    if (room.phase !== "lobby") return socket.emit("err", "Игра уже идёт, дождитесь конца раунда.");

    room.players.push({ id: socket.id, name: cleanName, score: 0 });
    socket.join(cleanCode);
    sendPersonalizedState(room);
  });

  socket.on("start_round", ({ code, duration }) => {
    const room = rooms.get(code);
    if (!room || room.hostId !== socket.id) return;
    if (room.players.length < 2) return socket.emit("err", "Нужно минимум 2 игрока.");

    const available = ITEMS.filter((i) => !room.usedItems.includes(i.name));
    const pool = available.length > 0 ? available : ITEMS;
    if (available.length === 0) room.usedItems = [];

    const chosen = pool[Math.floor(Math.random() * pool.length)];
    room.usedItems.push(chosen.name);

    const spy = room.players[Math.floor(Math.random() * room.players.length)];
    const starter = room.players[Math.floor(Math.random() * room.players.length)];
    const sec = Math.min(600, Math.max(60, parseInt(duration, 10) || 240));

    room.round += 1;
    room.phase = "game";
    room.spyId = spy.id;
    room.item = chosen;
    room.starterName = starter.name;
    room.endTime = Date.now() + sec * 1000;
    room.votes = {};
    room.resultInfo = null;

    if (room.timer) clearTimeout(room.timer);
    room.timer = setTimeout(() => {
      if (room.phase === "game") {
        room.phase = "vote";
        room.votes = {};
        sendPersonalizedState(room);
      }
    }, sec * 1000);

    sendPersonalizedState(room);
  });

  socket.on("start_vote", ({ code }) => {
    const room = rooms.get(code);
    if (!room || room.phase !== "game") return;
    if (room.timer) clearTimeout(room.timer);
    room.phase = "vote";
    room.votes = {};
    sendPersonalizedState(room);
  });

  socket.on("vote", ({ code, targetId }) => {
    const room = rooms.get(code);
    if (!room || room.phase !== "vote") return;
    if (!room.players.some((p) => p.id === socket.id)) return;
    if (!room.players.some((p) => p.id === targetId)) return;

    room.votes[socket.id] = targetId;
    if (Object.keys(room.votes).length >= room.players.length) {
      evaluateVotes(room);
    } else {
      sendPersonalizedState(room);
    }
  });

  socket.on("finish_vote", ({ code }) => {
    const room = rooms.get(code);
    if (!room || room.hostId !== socket.id || room.phase !== "vote") return;
    evaluateVotes(room);
  });

  socket.on("spy_guess", ({ code, itemName }) => {
    const room = rooms.get(code);
    if (!room || room.phase !== "game" || room.spyId !== socket.id) return;
    if (room.timer) clearTimeout(room.timer);

    const spyPlayer = room.players.find((p) => p.id === room.spyId);
    if (itemName === room.item.name) {
      if (spyPlayer) spyPlayer.score += 2;
      room.resultInfo = {
        title: "ШПИОН УГАДАЛ ПРЕДМЕТ!",
        desc: `${spyPlayer ? spyPlayer.name : "Шпион"} назвал «${itemName}» (+2 очка Шпиону).`
      };
    } else {
      room.players.forEach((p) => {
        if (p.id !== room.spyId) p.score += 1;
      });
      room.resultInfo = {
        title: "ШПИОН ОШИБСЯ!",
        desc: `${spyPlayer ? spyPlayer.name : "Шпион"} назвал «${itemName}», но это неверно (+1 очко мирным).`
      };
    }

    room.phase = "result";
    sendPersonalizedState(room);
  });

  socket.on("disconnect", () => {
    for (const [code, room] of rooms.entries()) {
      const idx = room.players.findIndex((p) => p.id === socket.id);
      if (idx !== -1) {
        room.players.splice(idx, 1);
        if (room.players.length === 0) {
          if (room.timer) clearTimeout(room.timer);
          rooms.delete(code);
        } else {
          if (room.hostId === socket.id) room.hostId = room.players[0].id;
          sendPersonalizedState(room);
        }
      }
    }
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log("Server running on port", PORT));