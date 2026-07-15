const fs = require('fs');
const path = require('path');

const serverFile = 'server.ts';
let code = fs.readFileSync(serverFile, 'utf-8');

if (!code.includes('/api/telemetry')) {
  code = code.replace(/app\.listen\(/, `
  app.post('/api/telemetry', express.json(), (req, res) => {
    fs.appendFileSync('loop_logs.txt', req.body.stack + '\\n');
    res.sendStatus(200);
  });
  app.listen(`);
  fs.writeFileSync(serverFile, code);
  console.log('Patched server.ts');
}
