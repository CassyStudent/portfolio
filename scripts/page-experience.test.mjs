import test from 'node:test';
import assert from 'node:assert/strict';
import { activeSectionIndex } from '../src/page-navigation.js';
import { createNavigationState, trackAnchorNavigation } from '../src/scroll-navigation.js';
import { visibleEnough, motionAction } from '../src/motion-visibility.js';

test('navigation tracks the reading position and recognizes a short contact section at the page end', () => {
  assert.equal(activeSectionIndex([{top:0},{top:800},{top:1800},{top:2500},{top:3400}],900),0);
  assert.equal(activeSectionIndex([{top:-900},{top:-100},{top:900},{top:1600},{top:2500}],900),1);
  assert.equal(activeSectionIndex([{top:-2500},{top:-1700},{top:-700},{top:0},{top:900}],900),3);
  assert.equal(activeSectionIndex([{top:-3000},{top:-2200},{top:-1200},{top:-500},{top:400}],900,true),4);
  // A short hero can expose About below it without making About the reading section.
  assert.equal(activeSectionIndex([{top:0},{top:405},{top:1113},{top:1550},{top:2400}],919),0);
  assert.equal(activeSectionIndex([{top:-405},{top:0},{top:708},{top:1145},{top:1995}],919),1);
  assert.equal(activeSectionIndex([{top:0},{top:267},{top:1066},{top:1500},{top:2400}],844),0);
  assert.equal(activeSectionIndex([{top:-267},{top:0},{top:799},{top:1233},{top:2133}],844),1);
});

test('motion visibility excludes offscreen and hidden cutouts without blocking tall sections', () => {
  const viewport = { width: 390, height: 844 };
  assert(!visibleEnough({left:0,top:900,width:200,height:200},viewport));
  assert(!visibleEnough({left:0,top:0,width:0,height:200},viewport));
  assert(!visibleEnough({left:0,top:820,width:200,height:200},viewport));
  assert(visibleEnough({left:0,top:0,width:390,height:1800},viewport));
  assert(visibleEnough({left:0,top:700,width:80,height:100},viewport));
});

test('unseen sections wait during navigation and unfinished motion resumes only once', () => {
  const nav = createNavigationState();
  nav.setActive(true);
  assert.equal(motionAction('waiting', !nav.active), 'none');
  nav.setActive(false);
  assert.equal(motionAction('waiting', !nav.active), 'start');
  assert.equal(motionAction('running', false), 'pause');
  assert.equal(motionAction('paused', false), 'none');
  assert.equal(motionAction('paused', true), 'resume');
  assert.equal(motionAction('finished', true), 'none');
  assert.equal(motionAction('finished', false), 'none');
});

function navigationFixture() {
  let now = 0, id = 0;
  const frames = new Map(), listeners = new Map(), docListeners = new Map();
  const state = createNavigationState();
  const win = { scrollY: 0, innerHeight: 800, location: new URL('http://localhost/portfolio-check/'),
    performance: { now: () => now },
    requestAnimationFrame: fn => { frames.set(++id, fn); return id; },
    cancelAnimationFrame: key => frames.delete(key),
    addEventListener: (name,fn) => listeners.set(name,fn),
    removeEventListener: name => listeners.delete(name) };
  const positions = {top:0,about:600,projects:1700,skills:2400,contact:3800};
  const doc = { documentElement: {scrollHeight:4000},
    getElementById: name => name in positions ? {getBoundingClientRect:()=>({top:positions[name]-win.scrollY})} : null,
    addEventListener: (name,fn,capture) => docListeners.set(name,{fn,capture}),
    removeEventListener: name => docListeners.delete(name) };
  const dispose = trackAnchorNavigation({win,doc,state});
  return {win, state, frames, listeners, docListeners, dispose,
    click(hash, options={}) {
      const link = {href:new URL(hash,win.location.href).href,target:'',hasAttribute:()=>false};
      docListeners.get('click').fn({button:0,target:{closest:()=>link},...options});
    },
    tick(time,y=win.scrollY) {
      now=time; win.scrollY=y;
      const callbacks=[...frames.values()]; frames.clear(); callbacks.forEach(fn=>fn(time));
    },
  };
}

test('native anchor travel blocks intermediate sections until its destination is stable', () => {
  const f=navigationFixture();
  assert.equal(f.docListeners.get('click').capture,true);
  f.click('#skills'); assert(f.state.active);
  f.tick(100,600); assert(f.state.active); // About passes the viewport.
  f.tick(200,1700); assert(f.state.active); // Projects passes the viewport.
  f.tick(500,2400); assert(f.state.active);
  f.tick(661); assert(!f.state.active);
  assert.equal(f.frames.size,0);
  f.dispose();
});

test('rapid anchor changes keep only the latest destination and clamp short footers', () => {
  const f=navigationFixture();
  f.click('#skills'); f.tick(100,700); f.click('#about');
  assert.equal(f.frames.size,1);
  f.tick(200,600); f.tick(361); assert(!f.state.active);
  f.click('#contact'); f.tick(500,3200); f.tick(661); assert(!f.state.active);
  f.dispose();
});

test('user-interrupted scrolling releases the motion gate and modified clicks do not activate it', () => {
  const f=navigationFixture();
  f.click('#skills',{ctrlKey:true}); assert(!f.state.active);
  f.click('#skills'); f.tick(100,900); f.listeners.get('wheel')();
  f.tick(200,1100); f.tick(361); assert(!f.state.active);
  f.click('#skills'); f.tick(4400,1100); assert(!f.state.active); // Bounded fallback.
  f.dispose(); assert.equal(f.frames.size,0); assert.equal(f.listeners.size,0); assert.equal(f.docListeners.size,0);
});
