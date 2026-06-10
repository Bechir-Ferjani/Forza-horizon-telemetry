const http = require('http');
const path = require('path');
const express = require('express');
const { WebSocketServer } = require('ws');
const config = require('./src/config');
const { createUdpListener } = require('./src/udp');

const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server });

app.use(express.static(path.join(__dirname, 'public')));

let latestPacket = null;
let packetCount = 0;

app.get('/api/latest', (req, res) => {
  res.json(latestPacket ?? { error: 'No data received yet' });
});

app.get('/api/status', (req, res) => {
  res.json({
    connected: latestPacket !== null,
    packetCount,
    clients: wss.clients.size,
    udpPort: config.UDP_PORT,
  });
});

wss.on('connection', (ws, req) => {
  const ip = req.socket.remoteAddress;
  console.log(`[WS] Client connected: ${ip} (total: ${wss.clients.size})`);

  if (latestPacket) {
    ws.send(JSON.stringify(latestPacket));
  }

  ws.on('close', () => {
    console.log(`[WS] Client disconnected: ${ip} (total: ${wss.clients.size})`);
  });
});

function broadcast(data) {
  const payload = JSON.stringify(data);
  for (const client of wss.clients) {
    if (client.readyState === 1) {
      client.send(payload);
    }
  }
}

createUdpListener({
  host: config.UDP_HOST,
  port: config.UDP_PORT,
  onPacket(data) {
    latestPacket = data;
    packetCount++;
    broadcast(data);
  },
});

server.listen(config.HTTP_PORT, () => {
  console.log(`[HTTP] Dashboard → http://localhost:${config.HTTP_PORT}`);
  console.log(`[WS]   WebSocket  → ws://localhost:${config.HTTP_PORT}`);
  console.log(`[UDP] Waiting for Forza on port ${config.UDP_PORT}`);
  console.log('');
  console.log('In Forza: Settings > HUD and Gameplay > Data Out');
  console.log(`  Data Out IP   = <this machine's local IP>`);
  console.log(`  Data Out Port = ${config.UDP_PORT}`);
  console.log('  Packet Format = Car Dash');
});
