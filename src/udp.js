const dgram = require('dgram');
const { parse } = require('./parser');

function createUdpListener({ host, port, onPacket, onError }) {
  const socket = dgram.createSocket('udp4');

  socket.on('message', (msg) => {
    const data = parse(msg);
    if (data) onPacket(data);
  });

  socket.on('error', (err) => {
    console.error('[UDP] Error:', err.message);
    if (onError) onError(err);
  });

  socket.bind(port, host, () => {
    const addr = socket.address();
    console.log(`[UDP] Listening on ${addr.address}:${addr.port}`);
  });

  return socket;
}

module.exports = { createUdpListener };
