// Mock MOSIP Secure Biometric Interface (SBI) Server
// Responds to MOSIPDISC, MOSIPDINFO, GET, and OPTIONS on 127.0.0.1 ports 4501 to 4515
import net from 'node:net';

function createMosipPortListener(port) {
  const server = net.createServer((socket) => {
    socket.on('data', (data) => {
      const text = data.toString();
      const isOptions = text.startsWith('OPTIONS');

      const headers = [
        'HTTP/1.1 200 OK',
        'Access-Control-Allow-Origin: *',
        'Access-Control-Allow-Methods: GET, POST, OPTIONS, MOSIPDISC, MOSIPDINFO',
        'Access-Control-Allow-Headers: *',
        'Content-Type: application/json',
        'Connection: close',
      ];

      if (isOptions) {
        socket.write(headers.join('\r\n') + '\r\n\r\n');
        socket.end();
        return;
      }

      const payload = JSON.stringify([
        {
          deviceId: 'COOP-FAYDA-L1-SCANNER',
          deviceStatus: 'READY',
          certification: 'L1',
          serviceVersion: '1.2.0',
          deviceSubId: ['FINGERPRINT', 'IRIS'],
          callbackId: `http://127.0.0.1:${port}/device`,
          purpose: 'Auth',
          specVersion: '0.9.5',
          deviceModel: 'Coop Bank BioShield L1 Certified Scanner',
          firmware: '2026.11',
        },
      ]);

      headers.push('Content-Length: ' + Buffer.byteLength(payload));
      socket.write(headers.join('\r\n') + '\r\n\r\n' + payload);
      socket.end();
    });

    socket.on('error', () => {});
  });

  server.listen(port, '127.0.0.1', () => {
    console.log(`MOSIP SBI Mock listening on 127.0.0.1:${port}`);
  });

  server.on('error', (err) => {
    // Port might be in use, ignore gracefully
  });
}

// Bind ports 4501 to 4515 to prevent any connection refused errors on any device probe
for (let p = 4501; p <= 4515; p++) {
  createMosipPortListener(p);
}
