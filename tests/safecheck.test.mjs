import {test} from 'node:test';import assert from 'node:assert/strict';import {assess} from '../src/lib/safecheck.ts';
const urls=['https://www.passportindia.gov.in/'];
test('recognizes exact catalogue host only',()=>{assert.equal(assess(urls[0],urls).status,'Recognized catalogue hostname');assert.equal(assess('https://www.passportindia.gov.in.evil.test',urls).status,'Suspicious indicators');});
test('rejects misleading credentials and invalid URLs',()=>{assert.equal(assess('https://www.passportindia.gov.in@evil.test',urls).status,'Suspicious indicators');assert.equal(assess('javascript:alert(1)',urls).status,'Invalid URL');});
