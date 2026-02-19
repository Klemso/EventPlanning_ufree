const https = require('https');
const http = require('http');

// Test du flow complet
async function testAuthFlow() {
    console.log('=== TEST LOGIN ===');
    
    // 1. Login
    const loginData = JSON.stringify({
        email: 'test@example.com',
        password: 'testpassword'
    });

    const loginOptions = {
        hostname: 'localhost',
        port: 3001,
        path: '/auth/login',
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Content-Length': Buffer.byteLength(loginData)
        }
    };

    return new Promise((resolve, reject) => {
        const req = http.request(loginOptions, (res) => {
            let data = '';
            
            res.on('data', (chunk) => {
                data += chunk;
            });
            
            res.on('end', () => {
                console.log('Login Status:', res.statusCode);
                console.log('Login Response:', data);
                console.log('Cookies reçus:', res.headers['set-cookie']);
                
                if (res.headers['set-cookie']) {
                    const cookies = res.headers['set-cookie'].join('; ');
                    console.log('\n=== TEST REFRESH ===');
                    
                    // 2. Test refresh avec les cookies
                    const refreshOptions = {
                        hostname: 'localhost',
                        port: 3001,
                        path: '/auth/refresh',
                        method: 'POST',
                        headers: {
                            'Cookie': cookies
                        }
                    };
                    
                    const refreshReq = http.request(refreshOptions, (refreshRes) => {
                        let refreshData = '';
                        
                        refreshRes.on('data', (chunk) => {
                            refreshData += chunk;
                        });
                        
                        refreshRes.on('end', () => {
                            console.log('Refresh Status:', refreshRes.statusCode);
                            console.log('Refresh Response:', refreshData);
                            resolve();
                        });
                    });
                    
                    refreshReq.on('error', reject);
                    refreshReq.end();
                } else {
                    console.log('Aucun cookie reçu lors du login');
                    resolve();
                }
            });
        });
        
        req.on('error', reject);
        req.write(loginData);
        req.end();
    });
}

testAuthFlow().catch(console.error);
