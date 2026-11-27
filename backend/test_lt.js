const http = require('https');
const data = JSON.stringify({ fname: 'X', sname: 'Y', email: `test${Date.now()}@test.com`, password: '123' });
const req = http.request({
    hostname: 'proud-turkeys-visit.loca.lt',
    path: '/api/auth/register',
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
        'Content-Length': data.length,
        'Bypass-Tunnel-Reminder': 'true'
    }
}, (res) => {
    let body = '';
    res.on('data', chunk => body += chunk);
    res.on('end', () => console.log('STATUS:', res.statusCode, 'BODY:', body.substring(0, 100)));
});
req.on('error', e => console.error(e));
req.write(data);
req.end();
