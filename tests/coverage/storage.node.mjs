import test from 'node:test';
import assert from 'node:assert/strict';
import {bootFixture} from './fixture.mjs';

test('a blocked storage read still shows a playable fresh orchard',async()=>{
 const {$,frame,save}=bootFixture([],{blocked:true});
 globalThis.localStorage.setItem=()=>{throw Error('storage denied');};
 await import('../../src/main.ts');
 assert.match($('save-note').textContent,/Local storage is unavailable/);
 assert.equal($('board').children.length,112);
 $('overlay-content').children.find(e=>e.tagName==='BUTTON').click();
 frame(performance.now()+50);
 assert.equal($('overlay').hidden,true);
 assert.match($('save-note').textContent,/keep this tab open/);
 assert.equal(save.size,0);
});
