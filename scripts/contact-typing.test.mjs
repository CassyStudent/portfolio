import test from 'node:test';
import assert from 'node:assert/strict';
import { CONTACT_WORDS, CONTACT_HOLD_MS, nextTypingState, initializeContactTyping, initializeSignatureTyping } from '../src/contact-typing.js';

test('contact words type, hold, erase, and wrap through the requested order', () => {
  let state = { wordIndex: 0, visibleChars: 0, phase: 'typing' };
  const held = [];
  for (let i = 0; i < 60 && held.length < 4; i++) {
    const previous = state;
    state = nextTypingState(state);
    assert(state.visibleChars >= 0 && state.visibleChars <= CONTACT_WORDS[state.wordIndex].length);
    if (previous.wordIndex === state.wordIndex) assert(Math.abs(state.visibleChars - previous.visibleChars) <= 1);
    if (state.phase === 'holding') { held.push(CONTACT_WORDS[state.wordIndex]); assert.equal(state.delay, CONTACT_HOLD_MS); }
    if (state.phase === 'gap') assert.equal(state.visibleChars, 0);
  }
  assert.deepEqual(held, ['now', 'later', 'soon', 'now']);
});

test('reduced motion displays a static complete word and starts no typing timer', () => {
  const oldDocument=globalThis.document,oldMatch=globalThis.matchMedia;
  let callback;
  const label={classList:{remove:()=>{},add:()=>{throw Error('Must not animate')}}};
  const element={parentElement:label,textContent:'fallback'};
  globalThis.document={querySelector:s=>s==='.contact-word'?element:{},addEventListener:()=>{},hidden:false};
  globalThis.matchMedia=()=>({matches:true,addEventListener:(_,fn)=>callback=fn});
  try {
    globalThis.window={IntersectionObserver:true};
    globalThis.IntersectionObserver=class{constructor(fn){this.fn=fn;}observe(){this.fn([{isIntersecting:true,intersectionRatio:1}]);}};
    initializeContactTyping();
    assert.equal(element.textContent,'now');
    callback();assert.equal(element.textContent,'now');
  } finally {
    globalThis.document=oldDocument;globalThis.matchMedia=oldMatch;
    delete globalThis.window;delete globalThis.IntersectionObserver;
  }
});

test('signature types exactly once and keeps the complete name without erasing', () => {
  const words = ['By Cassy Laurent'];
  let state = { wordIndex: 0, visibleChars: 0, phase: 'typing' };
  for (let i = 0; i < words[0].length; i++) {
    const before = state.visibleChars;
    state = nextTypingState(state, words, true);
    assert.equal(state.visibleChars, before + 1);
    assert(!['erasing', 'gap'].includes(state.phase));
  }
  assert.equal(state.phase, 'finished');
  assert.equal(words[0].slice(0,state.visibleChars),'By Cassy Laurent');
  for (let i = 0; i < 30; i++) assert.deepEqual(nextTypingState(state, words, true),state);
});

test('a slow font cannot flash the complete signature before its single typing pass', async () => {
  const names=['document','window','matchMedia','IntersectionObserver','setTimeout','clearTimeout'];
  const previous=Object.fromEntries(names.map(name=>[name,globalThis[name]]));
  let ready, serial=0, value='By Cassy Laurent';
  const timers=new Map(),history=[];
  const label={classList:{add:()=>{},remove:()=>{}}};
  const element={parentElement:label,get textContent(){return value;},set textContent(text){value=text;history.push(text);}};
  globalThis.document={querySelector:selector=>selector==='.signature-ink'?element:{},hidden:false,
    fonts:{ready:new Promise(resolve=>ready=resolve)},addEventListener:()=>{}};
  globalThis.window={IntersectionObserver:true};
  globalThis.matchMedia=()=>({matches:false,addEventListener:()=>{}});
  globalThis.IntersectionObserver=class{constructor(callback){this.callback=callback;}observe(){this.callback([{isIntersecting:true,intersectionRatio:1}]);}};
  globalThis.setTimeout=callback=>{timers.set(++serial,callback);return serial;};
  globalThis.clearTimeout=id=>timers.delete(id);
  try {
    initializeSignatureTyping();
    assert.equal(element.textContent,'');
    assert.equal(timers.size,0);
    ready(); await Promise.resolve();
    for(let i=0;i<30&&timers.size;i++){
      const [id,callback]=timers.entries().next().value;
      timers.delete(id); callback();
    }
    assert.equal(element.textContent,'By Cassy Laurent');
    assert.equal(timers.size,0);
    assert(history.every((text,index)=>index===0||text.length>=history[index-1].length));
  } finally {
    for(const name of names) if(previous[name]===undefined) delete globalThis[name];else globalThis[name]=previous[name];
  }
});
