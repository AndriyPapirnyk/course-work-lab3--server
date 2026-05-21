const mongoose = require("mongoose");

const connectDB = () => {
  const mongoURI =
    "mongodb+srv://papirnyk11_db_user:HHBmRjFvX7hxwDs9@iot.nbjo3ji.mongodb.net/?appName=iot";

  mongoose
    .connect(mongoURI)
    .then(() => console.log(`[DB] Базу підключено успішно`))
    .catch((err) => console.error(`[DB] Помилка підключення:`, err));
};

module.exports = connectDB;
