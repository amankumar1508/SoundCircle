const axios = require('axios');

async function testAuth() {
    try {
        const ts = Date.now();
        const res = await axios.post('http://localhost:5000/api/auth/register', {
            fname: 'Test',
            sname: 'User',
            email: `test${ts}@test.com`,
            password: 'password123'
        });
        console.log('Register Success:', res.data);

        const loginRes = await axios.post('http://localhost:5000/api/auth/login', {
            email: `test${ts}@test.com`,
            password: 'password123'
        });
        console.log('Login Success:', loginRes.data);
    } catch (err) {
        console.error('Error:', err.response ? err.response.data : err.message);
    }
}
testAuth();
