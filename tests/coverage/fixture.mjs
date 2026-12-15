import assert from 'node:assert/strict';

export function bootFixture(entries=[], {blocked=false}={}) {
 const n=new Map(), actions=[], win=new Map(), doc=new Map(), save=new Map(entries);let focused;
 class Item {
  constructor(tag='div',id=''){this.tagName=tag.toUpperCase();this.id=id;this.dataset={};this.attrs={};this.children=[];this.classes=new Set();this.classList={add:(name)=>this.classes.add(name)};}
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
 globalThis.localStorage={getItem:k=>{if(blocked)throw Error('storage unavailable');return save.get(k)??null;},setItem:(k,v)=>save.set(k,v)};
 let frame;globalThis.requestAnimationFrame=fn=>{frame=fn;};
 return {
  $, actions, doc, win, save, app, Item,
  focus:()=>focused,
  frame:(now)=>frame(now),
 };
}
