import test from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../src/app.js';

async function startTestServer() {
  const app = createApp();
  const server = await new Promise((resolve) => {
    const listener = app.listen(0, '127.0.0.1', () => resolve(listener));
  });
  const address = server.address();
  const baseUrl = `http://127.0.0.1:${address.port}`;
  return { server, baseUrl };
}

test('HTTP endpoints serve HTML, immutable GET /get JSON, error codes, and local PNGs', async () => {
  const { server, baseUrl } = await startTestServer();

  try {
    const homeRes = await fetch(`${baseUrl}/`);
    assert.equal(homeRes.status, 200);
    assert.match(homeRes.headers.get('content-type') ?? '', /text\/html/);
    const html = await homeRes.text();
    assert.match(html, /Snack Quest/);

    const getAllRes = await fetch(`${baseUrl}/get`);
    assert.equal(getAllRes.status, 200);
    assert.equal(getAllRes.headers.get('cache-control'), 'no-store');
    const allData = await getAllRes.json();
    assert.equal(allData.items.length, 9);
    assert.equal(allData.activeCategory, 'all');
    assert.deepEqual(allData.counts, { all: 9, sweet: 3, savory: 3, drinks: 3 });

    for (const category of ['sweet', 'savory', 'drinks']) {
      const catRes = await fetch(`${baseUrl}/get?category=${category}`);
      assert.equal(catRes.status, 200);
      const catData = await catRes.json();
      assert.equal(catData.activeCategory, category);
      assert.equal(catData.items.length, 3);
      assert.ok(catData.items.every((item) => item.category === category));
      assert.deepEqual(catData.counts, { all: 9, sweet: 3, savory: 3, drinks: 3 });
    }

    const badCategoryRes = await fetch(`${baseUrl}/get?category=spicy`);
    assert.equal(badCategoryRes.status, 400);
    const badData = await badCategoryRes.json();
    assert.match(badData.error, /Invalid category/);

    const postRes = await fetch(`${baseUrl}/get`, { method: 'POST' });
    assert.equal(postRes.status, 405);
    assert.equal(postRes.headers.get('allow'), 'GET');

    for (const item of allData.items) {
      const imgRes = await fetch(`${baseUrl}${item.image}`);
      assert.equal(imgRes.status, 200, `Expected 200 for ${item.image}`);
      assert.match(imgRes.headers.get('content-type') ?? '', /image\/png/);
      const buf = await imgRes.arrayBuffer();
      assert.ok(buf.byteLength > 1000, `Expected non-empty PNG for ${item.image}`);
    }
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

