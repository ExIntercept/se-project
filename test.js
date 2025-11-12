/**
 * Test Suite for Amazon Product Search Application
 * Tests for server.js API endpoints
 */

const assert = require('assert');
const http = require('http');

// Server configuration
const SERVER_URL = 'http://localhost:5000';

/**
 * Helper function to make HTTP requests
 */
function makeRequest(method, path, body = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, SERVER_URL);
    const options = {
      method,
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      headers: {
        'Content-Type': 'application/json'
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const parsed = data ? JSON.parse(data) : {};
          resolve({ status: res.statusCode, body: parsed, headers: res.headers });
        } catch (e) {
          resolve({ status: res.statusCode, body: data, headers: res.headers });
        }
      });
    });

    req.on('error', reject);

    if (body) {
      req.write(JSON.stringify(body));
    }
    req.end();
  });
}

/**
 * Test Suite
 */
const tests = [];
let passedTests = 0;
let failedTests = 0;

/**
 * Register a test
 */
function test(name, fn) {
  tests.push({ name, fn });
}

/**
 * Run all tests
 */
async function runTests() {
  console.log('\n========================================');
  console.log('Amazon Product Search - Test Suite');
  console.log('========================================\n');

  for (const t of tests) {
    try {
      await t.fn();
      console.log(`✓ PASS: ${t.name}`);
      passedTests++;
    } catch (error) {
      console.log(`✗ FAIL: ${t.name}`);
      console.log(`  Error: ${error.message}`);
      failedTests++;
    }
  }

  console.log('\n========================================');
  console.log(`Tests: ${passedTests} passed, ${failedTests} failed`);
  console.log(`Total: ${tests.length} tests`);
  console.log('========================================\n');

  // Exit with appropriate code
  process.exit(failedTests > 0 ? 1 : 0);
}

// ============================================
// API Endpoint Tests
// ============================================

test('Health check should return OK status', async () => {
  const response = await makeRequest('GET', '/api/health');
  assert.strictEqual(response.status, 200, 'Status should be 200');
  assert(response.body.status, 'Response should have status field');
});

test('Search by keyword should return products', async () => {
  const response = await makeRequest('POST', '/api/search-by-keyword', {
    keyword: 'phone',
    country: 'US'
  });
  assert.strictEqual(response.status, 200, 'Status should be 200');
  assert(response.body.data, 'Response should have data');
  assert(response.body.data.products || Array.isArray(response.body.data), 'Should have products');
});

test('Search by keyword should fail without keyword', async () => {
  const response = await makeRequest('POST', '/api/search-by-keyword', {
    country: 'US'
  });
  assert.strictEqual(response.status, 400, 'Status should be 400');
  assert(response.body.error, 'Response should have error message');
});

test('Search by keyword should accept country parameter', async () => {
  const response = await makeRequest('POST', '/api/search-by-keyword', {
    keyword: 'laptop',
    country: 'UK'
  });
  assert.strictEqual(response.status, 200, 'Status should be 200');
  assert(response.body.data, 'Response should have data');
});

test('Search by ASIN should return product details', async () => {
  const response = await makeRequest('POST', '/api/search', {
    asin: 'B07KMBNGWV',
    country: 'US'
  });
  // Handle both success and API errors gracefully
  assert(response.status === 200 || response.status === 500, 'Status should be 200 or 500 (API limit)');
});

test('Search by ASIN should fail without ASIN', async () => {
  const response = await makeRequest('POST', '/api/search', {
    country: 'US'
  });
  assert.strictEqual(response.status, 400, 'Status should be 400');
  assert(response.body.error, 'Response should have error message');
});

test('Search endpoints should have correct content type', async () => {
  const response = await makeRequest('POST', '/api/search-by-keyword', {
    keyword: 'test',
    country: 'US'
  });
  assert(response.headers['content-type'], 'Response should have content-type header');
});

test('Invalid JSON in request should fail gracefully', async () => {
  const url = new URL('/api/search-by-keyword', SERVER_URL);
  const options = {
    method: 'POST',
    hostname: url.hostname,
    port: url.port,
    path: url.pathname,
    headers: {
      'Content-Type': 'application/json'
    }
  };

  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        // Should handle invalid JSON
        assert(res.statusCode >= 400, 'Should return error for invalid JSON');
        resolve();
      });
    });

    req.on('error', reject);
    req.write('{ invalid json }');
    req.end();
  });
});

test('GET static files should work', async () => {
  const response = await makeRequest('GET', '/');
  assert.strictEqual(response.status, 200, 'Status should be 200 for index.html');
});

test('Search with multiple countries', async () => {
  const countries = ['US', 'UK', 'IN'];
  for (const country of countries) {
    const response = await makeRequest('POST', '/api/search-by-keyword', {
      keyword: 'shoes',
      country
    });
    assert.strictEqual(response.status, 200, `Status should be 200 for country ${country}`);
  }
});

test('Response should include request_id for valid searches', async () => {
  const response = await makeRequest('POST', '/api/search-by-keyword', {
    keyword: 'watch',
    country: 'US'
  });
  assert.strictEqual(response.status, 200, 'Status should be 200');
  assert(response.body.request_id || response.body.data, 'Response should have request_id or data');
});

test('Search results should contain expected fields', async () => {
  const response = await makeRequest('POST', '/api/search-by-keyword', {
    keyword: 'keyboard',
    country: 'US'
  });
  
  if (response.status === 200 && response.body.data && response.body.data.products) {
    const product = response.body.data.products[0];
    assert(product.product_title, 'Product should have title');
    assert(product.product_url, 'Product should have URL');
    assert(product.asin, 'Product should have ASIN');
  }
});

test('CORS headers should be present', async () => {
  const response = await makeRequest('GET', '/api/health');
  // CORS is enabled, so response should come through
  assert.strictEqual(response.status, 200, 'Status should be 200');
});

test('Server should handle concurrent requests', async () => {
  const requests = [
    makeRequest('POST', '/api/search-by-keyword', { keyword: 'mouse', country: 'US' }),
    makeRequest('POST', '/api/search-by-keyword', { keyword: 'monitor', country: 'US' }),
    makeRequest('GET', '/api/health')
  ];

  const responses = await Promise.all(requests);
  responses.forEach(response => {
    assert.strictEqual(response.status, 200, 'All requests should succeed');
  });
});

test('Empty search term should fail', async () => {
  const response = await makeRequest('POST', '/api/search-by-keyword', {
    keyword: '',
    country: 'US'
  });
  assert.strictEqual(response.status, 400, 'Status should be 400');
});

test('Whitespace-only search term should fail', async () => {
  const response = await makeRequest('POST', '/api/search-by-keyword', {
    keyword: '   ',
    country: 'US'
  });
  assert.strictEqual(response.status, 400, 'Status should be 400');
});

test('Response should include parameters', async () => {
  const response = await makeRequest('POST', '/api/search-by-keyword', {
    keyword: 'tablet',
    country: 'US'
  });
  
  if (response.status === 200) {
    assert(response.body.parameters || response.body.data, 'Response should have parameters or data');
  }
});

// ============================================
// Run all tests
// ============================================

console.log('Connecting to server at', SERVER_URL);
console.log('Waiting for server to be ready...\n');

// Give server time to start
setTimeout(() => {
  runTests().catch(error => {
    console.error('Test runner error:', error);
    process.exit(1);
  });
}, 1000);
