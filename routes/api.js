const express = require("express");
const User = require("../models/User");
const Log = require("../models/Log");

module.exports = (broadcastToWeb) => {
  const router = express.Router();

  // Перевірка RFID картки (Запит від ESP32)
  router.get("/access", async (req, res) => {
    const cardUid = req.query.uid;
    if (!cardUid) return res.status(400).json({ error: "UID мітки відсутній" });

    try {
      const user = await User.findOne({ uid: cardUid });

      if (user) {
        user.isInside = !user.isInside;
        user.lastActive = new Date();
        await user.save();

        const logAction = user.isInside ? "УВІЙШОВ" : "ВИЙШОВ";
        const newLog = new Log({
          uid: cardUid,
          name: user.name,
          action: logAction,
        });
        await newLog.save();

        broadcastToWeb("UPDATE_DASHBOARD");

        const screenMessage = user.isInside
          ? `HELLO, ${user.name}_`
          : `BYE, ${user.name}_`;
        return res.json({
          access: true,
          message: screenMessage.substring(0, 16).toUpperCase(),
        });
      } else {
        console.log(`[AUTH] Невідома картка: ${cardUid}`);

        const alertLog = new Log({
          uid: cardUid,
          name: "Невідомий пристрій",
          action: "ВІДМОВА",
        });
        await alertLog.save();

        broadcastToWeb("UNKNOWN_CARD:" + cardUid);
        broadcastToWeb("UPDATE_DASHBOARD");

        return res.json({ access: false, message: "SECURITY ALERT_ " });
      }
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  });

  // Отримання списку користувачів
  router.get("/users", async (req, res) => {
    try {
      const users = await User.find({}).sort({ lastActive: -1 });
      res.json(users);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // Одержання журналу подій
  router.get("/logs", async (req, res) => {
    try {
      const logs = await Log.find({}).sort({ timestamp: -1 }).limit(50);
      res.json(logs);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // Віддалене відкриття дверей через сайт
  router.get("/remote-unlock", async (req, res) => {
    try {
      const adminLog = new Log({
        uid: "SYSTEM",
        name: "Адміністратор",
        action: "ДИСТАНЦІЙНО",
      });
      await adminLog.save();

      broadcastToWeb("REMOTE_UNLOCK");
      broadcastToWeb("UPDATE_DASHBOARD");
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // Додавання користувача
  router.get("/add-user", async (req, res) => {
    const { uid, name, role } = req.query;
    try {
      const newUser = new User({ uid, name, role });
      await newUser.save();

      const regLog = new Log({ uid, name, action: "РЕЄСТРАЦІЯ" });
      await regLog.save();

      broadcastToWeb("UPDATE_DASHBOARD");
      res.json({ success: true });
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  });

  // Видалення користувача
  router.delete("/users/:uid", async (req, res) => {
    try {
      const deletedUser = await User.findOneAndDelete({ uid: req.params.uid });
      if (deletedUser) {
        const delLog = new Log({
          uid: req.params.uid,
          name: deletedUser.name,
          action: "ВИДАЛЕННЯ",
        });
        await delLog.save();

        broadcastToWeb("UPDATE_DASHBOARD");
        res.json({ success: true });
      } else {
        res.status(404).json({ error: "Не знайдено" });
      }
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // Очищення логів
  router.delete("/logs", async (req, res) => {
    try {
      await Log.deleteMany({});
      broadcastToWeb("UPDATE_DASHBOARD");
      res.json({ success: true, message: "Логи очищено" });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  return router;
};
