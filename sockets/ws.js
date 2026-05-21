const WebSocket = require("ws");

let wss;

const initWebSocket = (server) => {
  wss = new WebSocket.Server({ server });

  wss.on("connection", (ws) => {
    console.log("[WS] Нове підключення");
    ws.on("message", (message) => {
      if (message.toString() === "BELL_PRESSED") {
        broadcastToWeb("SHOW_MODAL");
      }
    });
  });

  return wss;
};

const broadcastToWeb = (message) => {
  if (!wss) return;
  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(message);
    }
  });
};

module.exports = { initWebSocket, broadcastToWeb };
