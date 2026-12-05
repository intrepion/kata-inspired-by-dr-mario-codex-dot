import test from 'node:test';
import assert from 'node:assert/strict';
import {decode} from '../../src/engine.ts';
test('Prism Orchard board, help focus and saved progress follow player controls',async()=>{
 const n=new Map(), actions=[], win=new Map(), doc=new Map(), save=new Map([['prism-orchard-save-v1','invalid']]);let focused;
 class Item {
  constructor(tag='div',id=''){this.tagName=tag.toUpperCase();this.id=id;this.dataset={};this.attrs={};this.children=[];this.classList={add(){}};}
  set innerHTML(s){this.html=s;for(const [,tag,id,attrs] of s.matchAll(/<(\w+)[^>]*?\bid="([^"]+)"([^>]*)>/g)){const el=new Item(tag,id);el.hidden=/\bhidden\b/.test(attrs);n.set(id,el);}}
  replaceChildren(...x){this.children=x;}
  append(...x){this.children.push(...x);}
  setAttribute(k,v){this.attrs[k]=v;}
  addEventListener(k,v){this['on'+k]=v;}
  click(){if(!this.disabled)this.onclick?.({detail:0,preventDefault(){}});}
  setPointerCapture(id){this.pointer=id;}
  focus(){focused=this.id;}
 }
 const app=new Item();const $=id=>{assert.ok(n.has(id),id);return n.get(id);};
 globalThis.document={querySelector:()=>app,getElementById:id=>n.get(id),createElement:k=>new Item(k),querySelectorAll(){if(!actions.length)for(const [,a] of app.html.matchAll(/data-action="([^"]+)"/g)){const el=new Item('button');el.dataset.action=a;actions.push(el);}return actions;},addEventListener:(k,v)=>doc.set(k,v),hidden:false};
 globalThis.window={addEventListener:(k,v)=>win.set(k,v)};
 globalThis.localStorage={getItem:k=>save.get(k)??null,setItem:(k,v)=>save.set(k,v)};
 let frame;globalThis.requestAnimationFrame=fn=>{frame=fn;};
 await import('../../src/main.ts');
 const run=()=>frame(now+=50);
 const click=()=> $('overlay-content').children.find(e=>e.tagName==='BUTTON').click();
 const send=(event,key,target=app,repeat=false)=>win.get(event)({key,target,repeat,preventDefault(){}});
 let now=performance.now();
 assert.match($('save-note').textContent,/incompatible save/);
 assert.equal($('board').children.length,112);
 click();run();assert.equal($('overlay').hidden,true);
 const state=()=>decode(save.get('prism-orchard-save-v1'));
 assert.ok(state().active);
 const x=state().active.x;
 send('keydown','ArrowLeft');send('keyup','ArrowLeft');run();
 assert.equal(state().active.x,x-1);
 send('keydown','ArrowUp');send('keyup','ArrowUp');
 $('hint-toggle').click();assert.equal($('hint-toggle').attrs['aria-expanded'],'true');
 $('help').click();run();assert.equal($('tutorial').hidden,false);assert.equal(focused,'close-help');
 const paused=save.get('prism-orchard-save-v1');
 send('keydown',' ');send('keyup',' ');run();assert.equal(save.get('prism-orchard-save-v1'),paused);
 send('keydown','Escape');run();assert.equal(focused,'help');assert.equal($('tutorial').hidden,true);
 click();run();
 const right=actions.find(x=>x.dataset.action==='right');
 const before=state().active.x;
 const timeBefore=state().fallMs;
 send('keydown',' ',new Item('button'),true);
 run();
 assert.equal(state().cursor,2,'repeat on a focused control does not hard drop');
 assert.ok(state().fallMs>=timeBefore);

 right.onpointerdown({pointerId:7,preventDefault(){}});right.onpointercancel();run();assert.equal(right.pointer,7);assert.equal(state().active.x,before+1);
 const beforeDuplicate=state().active.x;
 right.onclick({detail:1});
 run();
 assert.equal(state().active.x,beforeDuplicate,'pointer-generated click does not move twice');
 right.click();run();
 assert.equal(state().active.x,beforeDuplicate+1,'keyboard-generated click still moves');
 const down=actions.find(x=>x.dataset.action==='down');
 down.onpointerdown({pointerId:8,preventDefault(){}});
 down.onlostpointercapture();
 run();
 const y=state().active.y;
 run();run();run();run();
 assert.equal(state().active.y,y,'lost pointer capture stops held movement before natural gravity');
 $('hint-toggle').click();
 assert.equal($('hint-toggle').attrs['aria-expanded'],'false');
 send('keydown',' ');send('keyup',' ');run();assert.ok(state().cursor>2);

 document.hidden=true;doc.get('visibilitychange')();run();
 assert.equal($('pause').textContent,'▷ Resume');
 $('endless').click();run();assert.equal($('mode-label').textContent,'ENDLESS MODE');
 assert.equal(state().mode,'endless');
 const persisted=save.get('prism-orchard-save-v1');
 localStorage.setItem=()=>{throw Error('storage unavailable');};
 $('pause').click();run();
 assert.match($('save-note').textContent,/Local storage unavailable/);
 assert.equal(save.get('prism-orchard-save-v1'),persisted);
 localStorage.setItem=(k,v)=>save.set(k,v);

 $('restart').click();run();assert.equal(state().mode,'campaign');assert.equal(state().score,0);
});
