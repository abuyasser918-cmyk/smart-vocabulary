import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  createPushService,
  getDubaiScheduleInfo,
  isValidCronSecret,
  MAX_DEVICES_PER_ACCOUNT,
  PushServiceError,
  type PushTransportAdapter,
  type RawWebPushSubscription,
  type RedisStoreAdapter,
} from '../server/pushService.ts';

function createMemoryRedis(): {
  adapter: RedisStoreAdapter;
  getCommandCount: () => number;
  resetCommandCount: () => void;
  dumpAllJson: () => string;
} {
  const store = new Map<string, { value: string; expiresAtMs: number | null }>();
  let commandCount = 0;

  function readAlive(key: string): string | null {
    const entry = store.get(key);
    if (!entry) return null;
    if (entry.expiresAtMs !== null && Date.now() > entry.expiresAtMs) {
      store.delete(key);
      return null;
    }
    return entry.value;
  }

  const adapter: RedisStoreAdapter = {
    async get(key) {
      commandCount += 1;
      return readAlive(key);
    },
    async set(key, value, opts) {
      commandCount += 1;
      if (opts?.nx && readAlive(key) !== null) {
        return null;
      }
      const expiresAtMs = opts?.ex && opts.ex > 0 ? Date.now() + opts.ex * 1000 : null;
      store.set(key, { value, expiresAtMs });
      return 'OK';
    },
    async del(key) {
      commandCount += 1;
      return store.delete(key) ? 1 : 0;
    },
  };

  return {
    adapter,
    getCommandCount: () => commandCount,
    resetCommandCount: () => {
      commandCount = 0;
    },
    dumpAllJson: () => JSON.stringify(Array.from(store.entries())),
  };
}

function makeSub(id: string): RawWebPushSubscription {
  return {
    endpoint: `https://push.example.com/v1/device/${id}`,
    expirationTime: null,
    keys: {
      p256dh: `B${id}_p256dh_secret_key_value_1234567890`,
      auth: `${id}_auth_secret_token`,
    },
  };
}

async function runTests() {
  const UID = 'uid_abuyasser_single_account';
  const mem = createMemoryRedis();

  const sentPayloads: Array<{
    endpoint: string;
    payload: string;
    urgency?: 'very-low' | 'low' | 'normal' | 'high';
    TTL?: number;
  }> = [];
  const forcedFailures = new Map<string, number>();

  const mockTransport: PushTransportAdapter = {
    async sendNotification(sub, payload, opts) {
      const failCode = forcedFailures.get(sub.endpoint);
      if (failCode) {
        const err = new Error(`Push error HTTP ${failCode}`) as Error & { statusCode?: number };
        err.statusCode = failCode;
        throw err;
      }
      sentPayloads.push({
        endpoint: sub.endpoint,
        payload,
        urgency: opts?.urgency,
        TTL: opts?.TTL,
      });
      return { statusCode: 201 };
    },
  };

  const service = createPushService({
    getRedis: () => mem.adapter,
    getTransport: () => mockTransport,
  });

  // 1. Register 4 independent devices under 1 Google account UID
  const d1 = await service.registerDevice({
    uid: UID,
    deviceId: 'dev_iphone_001',
    deviceName: 'iPhone',
    platform: 'ios',
    browser: 'Safari',
    subscription: makeSub('iphone'),
  });
  assert.equal(d1.devices.length, 1);

  await service.registerDevice({
    uid: UID,
    deviceId: 'dev_tablet_002',
    deviceName: 'Android Tablet',
    platform: 'android',
    browser: 'Chrome',
    subscription: makeSub('tablet'),
  });
  await service.registerDevice({
    uid: UID,
    deviceId: 'dev_samsung_003',
    deviceName: 'Samsung Android Phone',
    platform: 'android',
    browser: 'Samsung Internet',
    subscription: makeSub('samsung'),
  });
  const d4 = await service.registerDevice({
    uid: UID,
    deviceId: 'dev_mac_004',
    deviceName: 'Mac',
    platform: 'mac',
    browser: 'Chrome',
    subscription: makeSub('mac'),
  });
  assert.equal(d4.devices.length, MAX_DEVICES_PER_ACCOUNT);
  assert.equal(d4.maxDevices, 4);

  // Re-registering same deviceId deduplicates without consuming a 5th slot
  const reReg = await service.registerDevice({
    uid: UID,
    deviceId: 'dev_mac_004',
    deviceName: 'MacBook Pro',
    platform: 'mac',
    browser: 'Safari',
    subscription: makeSub('mac_refreshed'),
  });
  assert.equal(reReg.devices.length, 4);
  assert.equal(reReg.registeredDevice.deviceName, 'MacBook Pro');

  // Re-registering with matching endpoint deduplicates too
  const endpointDedup = await service.registerDevice({
    uid: UID,
    deviceId: 'dev_samsung_reinstalled_003',
    deviceName: 'Samsung Phone',
    platform: 'android',
    browser: 'Chrome',
    subscription: makeSub('samsung'),
  });
  assert.equal(endpointDedup.devices.length, 4);

  // Adding a genuinely 5th new device must fail with 409 MAX_DEVICES_REACHED
  await assert.rejects(
    () =>
      service.registerDevice({
        uid: UID,
        deviceId: 'dev_fifth_005',
        deviceName: '5th Device',
        platform: 'other',
        browser: 'Firefox',
        subscription: makeSub('fifth'),
      }),
    (err: unknown) => err instanceof PushServiceError && err.status === 409 && err.errorCode === 'MAX_DEVICES_REACHED'
  );
  console.log('PASS [1-2]: 4 devices under 1 UID, deduplication, and 5th-device 409 cap enforced.');

  // 3. Asia/Dubai schedule boundary checks + 0 Redis commands during quiet hours
  // Asia/Dubai = UTC+4 (no DST):
  // 06:59 Dubai = 02:59 UTC | 07:00 Dubai = 03:00 UTC | 23:50 Dubai = 19:50 UTC | 00:00 Dubai = 20:00 UTC
  const dubai0659 = new Date('2026-06-15T02:59:00Z');
  const dubai0700 = new Date('2026-06-15T03:00:00Z');
  const dubai2350 = new Date('2026-06-15T19:50:00Z');
  const dubai2359 = new Date('2026-06-15T19:59:00Z');
  const dubai0000 = new Date('2026-06-15T20:00:00Z');

  assert.equal(getDubaiScheduleInfo(dubai0659, 10).isWithinActiveWindow, false);
  assert.equal(getDubaiScheduleInfo(dubai0700, 10).slotTimeLabel, '07:00');
  assert.equal(getDubaiScheduleInfo(dubai0700, 10).slotIndex, 0);
  assert.equal(getDubaiScheduleInfo(dubai2350, 10).slotTimeLabel, '23:50');
  assert.equal(getDubaiScheduleInfo(dubai2350, 10).slotIndex, 101);
  assert.equal(getDubaiScheduleInfo(dubai2359, 10).slotTimeLabel, '23:50');
  assert.equal(getDubaiScheduleInfo(dubai0000, 10).isWithinActiveWindow, false);

  mem.resetCommandCount();
  const quietRes1 = await service.runScheduledCronTick(dubai0659);
  const quietRes2 = await service.runScheduledCronTick(dubai0000);
  assert.equal(quietRes1.skipped, true);
  assert.equal(quietRes1.reason, 'quiet_hours');
  assert.equal(quietRes2.skipped, true);
  assert.equal(quietRes2.reason, 'quiet_hours');
  assert.equal(mem.getCommandCount(), 0);
  console.log('PASS [3]: Asia/Dubai active window (07:00..23:59) & quiet hours (00:00..06:59 with 0 Redis ops).');

  // 4. Send scheduled tick at 07:00 Dubai -> reaches all 4 devices with identical payload
  sentPayloads.length = 0;
  const tick0700 = await service.runScheduledCronTick(dubai0700);
  assert.equal(tick0700.skipped, false);
  assert.equal(tick0700.sentCount, 4);
  assert.equal(tick0700.failedCount, 0);
  assert.equal(sentPayloads.length, 4);
  const distinctPayloads = new Set(sentPayloads.map((p) => p.payload));
  assert.equal(distinctPayloads.size, 1);

  // 5. Duplicate prevention: second cron hit in the exact same 10-min slot (e.g. 07:04) sends 0 notifications
  sentPayloads.length = 0;
  const retry0704 = await service.runScheduledCronTick(new Date('2026-06-15T03:04:00Z'));
  assert.equal(retry0704.skipped, true);
  assert.equal(retry0704.reason, 'duplicate_slot_prevented');
  assert.equal(sentPayloads.length, 0);
  console.log('PASS [4-5]: Scheduled push sent identical payload to all 4 devices & duplicate retry prevented.');

  // 6. Toggle 1 device off -> next slot (23:50) sends to 3 devices only; last slot check
  await service.setDeviceEnabled(UID, 'dev_tablet_002', false);
  sentPayloads.length = 0;
  const tick2350 = await service.runScheduledCronTick(dubai2350);
  assert.equal(tick2350.skipped, false);
  assert.equal(tick2350.sentCount, 3);
  assert.equal(sentPayloads.length, 3);

  // Re-enable tablet
  await service.setDeviceEnabled(UID, 'dev_tablet_002', true);

  // 7. HTTP 410 on 1 device deletes ONLY that device while keeping the other 3 intact; HTTP 503 preserves device
  forcedFailures.set(makeSub('iphone').endpoint, 410);
  forcedFailures.set(makeSub('tablet').endpoint, 503);
  sentPayloads.length = 0;
  const tick0710 = await service.runScheduledCronTick(new Date('2026-06-15T03:10:00Z'));
  assert.equal(tick0710.sentCount, 2); // samsung + mac succeeded
  assert.equal(tick0710.failedCount, 2);
  assert.equal(tick0710.removedCount, 1); // ONLY iphone removed (410)

  const statusAfter = await service.getAccountPushStatus(UID);
  assert.equal(statusAfter.devices.length, 3);
  assert.equal(statusAfter.devices.some((d) => d.deviceId === 'dev_iphone_001'), false);
  const tabletSummary = statusAfter.devices.find((d) => d.deviceId === 'dev_tablet_002');
  assert.equal(tabletSummary?.lastError, 'HTTP_503');
  console.log('PASS [6-7]: Device toggle + isolated 410 removal + non-destructive 503 error tracking.');

  // 8. Delete 1 device manually -> 2 remain; secret leakage check in public summary & stored keys
  await service.removeDevice(UID, 'dev_mac_004');
  const statusAfterDelete = await service.getAccountPushStatus(UID);
  assert.equal(statusAfterDelete.devices.length, 2);
  const publicSerialized = JSON.stringify(statusAfterDelete);
  assert.equal(publicSerialized.includes('p256dh'), false);
  assert.equal(publicSerialized.includes('auth_secret'), false);
  assert.equal(publicSerialized.includes('push.example.com'), false);

  // Timing-safe cron secret helper check
  assert.equal(isValidCronSecret('secret123', 'secret123'), true);
  assert.equal(isValidCronSecret('wrong', 'secret123'), false);
  assert.equal(isValidCronSecret('', 'secret123'), false);

  // 8b. Rich reminder queue sync (word details + imagePath), unsafe image rejection, & rotation across slots
  forcedFailures.clear();
  const syncRes = await service.syncReminderQueue(UID, {
    scope: 'active',
    cards: [
      {
        wordId: 'w_apfel',
        meaningId: 'm_apfel',
        title: 'تذكّر: der Apfel — التفاحة',
        body: 'المعنى: التفاحة\nالتصنيف: ضعيفة · اسم\nمثال: Ich esse einen Apfel.',
        imagePath: '/api/image-proxy?url=https%3A%2F%2Fexample.com%2Fapfel.jpg',
      },
      {
        wordId: 'w_unsafe',
        meaningId: 'm_unsafe',
        title: 'تذكّر: das Buch — الكتاب',
        body: 'المعنى: الكتاب\nالتصنيف: صعبة · اسم',
        imagePath: 'javascript:alert(1)',
      },
    ],
  });
  assert.equal(syncRes.syncedCount, 2);

  sentPayloads.length = 0;
  const richTick1 = await service.runScheduledCronTick(new Date('2026-06-15T03:20:00Z'));
  assert.equal(richTick1.skipped, false);
  assert.equal(richTick1.sentWithCard, true);
  assert.equal(sentPayloads.length, 2);
  const firstParsed = JSON.parse(sentPayloads[0].payload) as {
    title: string;
    body: string;
    image?: string;
    data?: { meaningId?: string };
  };

  sentPayloads.length = 0;
  const richTick2 = await service.runScheduledCronTick(new Date('2026-06-15T03:30:00Z'));
  assert.equal(richTick2.skipped, false);
  assert.equal(richTick2.sentWithCard, true);
  const secondParsed = JSON.parse(sentPayloads[0].payload) as {
    title: string;
    body: string;
    image?: string;
    data?: { meaningId?: string };
  };

  // Both cards rotated without repeating back-to-back, unsafe javascript: image stripped
  assert.notEqual(firstParsed.data?.meaningId, secondParsed.data?.meaningId);
  const apfelPayload = firstParsed.data?.meaningId === 'm_apfel' ? firstParsed : secondParsed;
  const buchPayload = firstParsed.data?.meaningId === 'm_unsafe' ? firstParsed : secondParsed;
  assert.equal(apfelPayload.image, '/api/image-proxy?url=https%3A%2F%2Fexample.com%2Fapfel.jpg');
  assert.equal(apfelPayload.body.includes('التفاحة'), true);
  assert.equal(buchPayload.image, undefined);

  // Test push picks card with image when available, uses high urgency, and includes sound/vibrate flags
  sentPayloads.length = 0;
  const testRes = await service.sendTestPush(UID);
  assert.equal(testRes.sentWithCard, true);
  assert.equal(sentPayloads[0].urgency, 'high');
  assert.equal((sentPayloads[0].TTL ?? 0) >= 1800, true);
  const testParsed = JSON.parse(sentPayloads[0].payload) as {
    image?: string;
    title?: string;
    silent?: boolean;
    vibrate?: number[];
  };
  assert.equal(testParsed.image, '/api/image-proxy?url=https%3A%2F%2Fexample.com%2Fapfel.jpg');
  assert.equal(testParsed.silent, false);
  assert.deepEqual(testParsed.vibrate, [200, 100, 200]);

  // Toggling soundEnabled = false updates Web Push payload to silent: true & vibrate: []
  await service.updateScheduleConfig(UID, { soundEnabled: false });
  sentPayloads.length = 0;
  await service.sendTestPush(UID);
  const mutedParsed = JSON.parse(sentPayloads[0].payload) as {
    silent?: boolean;
    vibrate?: number[];
  };
  assert.equal(mutedParsed.silent, true);
  assert.deepEqual(mutedParsed.vibrate, []);
  await service.updateScheduleConfig(UID, { soundEnabled: true });
  console.log('PASS [8]: Device removal, secret safety, rich word+image queue sync, sound flags & sequential rotation.');

  // 9. Graceful Redis failure check & zero hardcoded secrets in server/pushService.ts
  const pushServiceSource = fs.readFileSync(
    path.resolve(process.cwd(), 'server/pushService.ts'),
    'utf8'
  );
  assert.equal(pushServiceSource.includes('gQAAAAAAA'), false, 'Hardcoded Redis token found');
  assert.equal(pushServiceSource.includes('Ds5pP1b'), false, 'Hardcoded VAPID private key found');

  const brokenService = createPushService({
    getRedis: () => {
      throw new PushServiceError(503, 'UPSTASH_NOT_CONFIGURED', 'Not configured');
    },
    getTransport: () => mockTransport,
  });
  await assert.rejects(
    () => brokenService.getAccountPushStatus(UID),
    (err: unknown) => err instanceof PushServiceError && err.status === 503
  );

  // 10. Confirm Firestore & SW notification image support are intact
  for (const requiredFile of [
    'firestore.rules',
    'firebase-blueprint.json',
    'src/db/schemaMap.ts',
    'src/services/vocabRepository.ts',
    'public/sw-notifications.js',
  ]) {
    assert.equal(fs.existsSync(path.resolve(process.cwd(), requiredFile)), true, `Missing ${requiredFile}`);
  }
  const swSource = fs.readFileSync(
    path.resolve(process.cwd(), 'public/sw-notifications.js'),
    'utf8'
  );
  assert.equal(swSource.includes('resolvedImage'), true);
  assert.equal(swSource.includes('image: resolvedImage'), true);
  assert.equal(swSource.includes('silent: isSilent'), true);
  assert.equal(swSource.includes('renotify: !isSilent'), true);
  assert.equal(swSource.includes('vibratePattern'), true);
  assert.equal(swSource.includes('TADHAKKUR_PUSH_RECEIVED'), true);
  console.log('PASS [9-10]: Secret hygiene, unavailable-Redis handling + Firestore/SW image & sound support verified.');
}

runTests().catch((err) => {
  console.error('TEST FAILURE:', err);
  process.exit(1);
});
