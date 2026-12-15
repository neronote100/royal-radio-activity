import {test} from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import vm from 'node:vm';
const tracks=vm.runInNewContext(readFileSync('tracks.js','utf8')+'\nTRACKS');const html=readFileSync('index.html','utf8');const app=readFileSync('app.js','utf8');
test('32 tracks, unique ids',()=>{assert.equal(tracks.length,32);assert.equal(new Set(tracks.map(t=>t.id)).size,32)});
test('all covers official CDN',()=>{assert.ok(tracks.every(t=>new URL(t.cover).hostname==='cdn1.suno.ai'))});
test('official embed only',()=>{assert.match(app,/https:\/\/suno\.com\/embed\//);assert.doesNotMatch(app,/audio-download|cdn.*mp3/)});
test('activity bundle referenced',()=>assert.match(html,/type="module" src="activity.bundle.js"/));
test('no service worker in activity',()=>assert.doesNotMatch(app,/serviceWorker\.register/));
test('activity uses external link SDK',()=>assert.match(app,/commands\.openExternalLink/));
