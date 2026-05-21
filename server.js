const express = require("express");
const cors = require("cors");
const http = require("http");

const connectDB = require("./config/db");
const { initWebSocket, broadcastToWeb } = require("./sockets/ws");
const apiRoutes = require("./routes/api");

const app = express();
const PORT = 3000;

connectDB();

app.use(cors());
app.use(express.json());

const server = http.createServer(app);

initWebSocket(server);

app.use("/api", apiRoutes(broadcastToWeb));

server.listen(PORT, "0.0.0.0", () => {
  console.log(`=================================`);
  console.log(`[SYS] IoT Сервер активний (Порт ${PORT})`);
  console.log(`=================================`);
});
