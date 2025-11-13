const http = require('http');

// Test the health endpoint
const healthOptions = {
  hostname: 'localhost',
  port: 3000,
  path: '/health',
  method: 'GET'
};

console.log('Testing health endpoint...');
const healthReq = http.request(healthOptions, (res) => {
  console.log(`Health endpoint status: ${res.statusCode}`);
  res.on('data', (chunk) => {
    console.log(`Health response: ${chunk}`);
  });
});

healthReq.on('error', (error) => {
  console.error('Health endpoint error:', error.message);
});

healthReq.end();

// Test the API docs endpoint
const docsOptions = {
  hostname: 'localhost',
  port: 3000,
  path: '/api-docs',
  method: 'GET'
};

console.log('Testing API docs endpoint...');
const docsReq = http.request(docsOptions, (res) => {
  console.log(`API docs endpoint status: ${res.statusCode}`);
  res.on('data', (chunk) => {
    console.log(`API docs response length: ${chunk.length} bytes`);
  });
});

docsReq.on('error', (error) => {
  console.error('API docs endpoint error:', error.message);
});

docsReq.end();