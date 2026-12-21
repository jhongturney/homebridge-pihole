const { test } = require('node:test');
const assert = require('node:assert/strict');
const { join, dirname } = require('node:path');
const { mkdtempSync, rmSync, statSync, readdirSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { inspect } = require('node:util');
const { MockAgent, setGlobalDispatcher, getGlobalDispatcher } = require('undici');
const { HomebridgeAPI } = require(join(dirname(require.resolve('homebridge')), 'api.js'));

for (const reversed of [false, true]) {
  test('Pi-hole switch and private session, reversed=' + reversed, async t => {
    const dir = mkdtempSync(join(tmpdir(), 'pihole-test-'));
    const previous = getGlobalDispatcher();
    const agent = new MockAgent();
    agent.disableNetConnect();
    setGlobalDispatcher(agent);
    t.after(async () => {
      setGlobalDispatcher(previous);
      await agent.close();
      rmSync(dir, { recursive: true, force: true });
    });
    const pool = agent.get('https://pi.invalid');
    const session = { valid: true, sid: 'private-sid', csrf: 'private-csrf' };
    const headers = { 'x-ftl-sid': session.sid };
    const auth = '/api/auth';
    const path = '/api/dns/blocking';
    pool.intercept({ path: auth }).reply(200, { session: { valid: false } });
    pool.intercept({ path: auth, method: 'POST', body: '{"password":"private-password"}' }).reply(200, { session });
    pool.intercept({ path: auth, headers }).reply(200, { session }).times(2);
    pool.intercept({ path, headers }).reply(200, { blocking: 'enabled' });
    pool.intercept({ path, headers, method: 'POST', body: '{"blocking":false,"timer":60}' }).reply(200, { blocking: 'disabled' });
    pool.intercept({ path, headers, method: 'POST', body: '{"blocking":true}' }).reply(200, { blocking: 'enabled' });
    const api = new HomebridgeAPI();
    let Switch;
    api.on('registerAccessory', (name, ctor, plugin) => {
      assert.equal(name, 'Pihole');
      assert.equal(plugin, 'homebridge-pihole');
      Switch = ctor;
    });
    require('./dist/index.js').default(api);
    const logs = [];
    const log = (...args) => logs.push(inspect(args, {depth: null}));
    log.info = log.error = log;
    const accessory = new Switch(log, { name: 'Pi-hole', baseUrl: 'https://pi.invalid',
      reversed, auth: 'private-password', time: 60, persistSession: true },
      { hap: api.hap, user: { storagePath: () => dir } });
    const on = accessory.getServices()[1].getCharacteristic(api.hap.Characteristic.On);
    assert.equal(await on.handleGetRequest(), !reversed);
    await on.handleSetRequest(reversed);
    await on.handleSetRequest(!reversed);
    assert.doesNotMatch(logs.join(' '), /private-/);
    assert.equal(statSync(join(dir, readdirSync(dir)[0])).mode & 0o777, 0o600);
    agent.assertNoPendingInterceptors();
  });
}
