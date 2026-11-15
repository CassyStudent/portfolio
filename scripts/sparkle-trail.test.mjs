import test from 'node:test';
import assert from 'node:assert/strict';
import { SPARKLE_LIMIT, SPARKLE_INTERVAL, trailSamples, sparkleParticle, sparklePose, initializeSparkleTrail } from '../src/sparkle-trail.js';

test('trail sampling limits density and suppresses stationary or excessive event rates', () => {
  assert.deepEqual(trailSamples(null,{x:10,y:10},100),[]);
  assert.deepEqual(trailSamples({x:0,y:0},{x:100,y:100},SPARKLE_INTERVAL-1),[]);
  assert.deepEqual(trailSamples({x:0,y:0},{x:3,y:3},100),[]);
  const points=trailSamples({x:0,y:0},{x:2000,y:1000},40);
  assert.equal(points.length,2);
  assert.deepEqual(points.at(-1),{x:2000,y:1000});
});

test('visible glints drift gently downward, shrink and fade to expiry', () => {
  const star=sparkleParticle({x:100,y:100},0,0,()=>.5);
  assert(star.star&&star.size>=18&&star.size<=28);
  const dust=sparkleParticle({x:100,y:100},0,1,()=>.5);
  assert(!dust.star&&dust.size<4);
  const start=sparklePose(star,0),peak=sparklePose(star,star.life*.18),late=sparklePose(star,star.life*.95);
  assert.equal(start.alpha,0);
  assert(peak.alpha>late.alpha&&peak.scale>late.scale);
  assert(late.y>peak.y&&late.y-star.y<40);
  assert.equal(sparklePose(star,star.life),null);
});

function browserFixture({coarse=false,reduce=false}={}) {
  let now=0,id=0,drawn=0;
  const listeners=new Map(),docListeners=new Map(),frames=new Map(),nodes=[];
  const media={reduce:{matches:reduce,addEventListener:(_,fn)=>media.reduce.changed=fn,removeEventListener:()=>{}},mouse:{matches:!coarse,addEventListener:(_,fn)=>media.mouse.changed=fn,removeEventListener:()=>{}}};
  const pen=()=>new Proxy({createRadialGradient:()=>({addColorStop:()=>{}}),drawImage:()=>drawn++,arc:()=>drawn++},{get:(target,key)=>target[key]??(()=>{})});
  const doc={hidden:false,documentElement:{},createElement:()=>({className:'',setAttribute:()=>{},getContext:()=>pen(),remove(){const i=nodes.indexOf(this);if(i>=0)nodes.splice(i,1);}}),body:{append:node=>nodes.push(node)},addEventListener:(key,fn)=>docListeners.set(key,fn),removeEventListener:key=>docListeners.delete(key)};
  const win={innerWidth:1366,innerHeight:950,devicePixelRatio:2,performance:{now:()=>now},matchMedia:q=>q.includes('reduced')?media.reduce:media.mouse,getComputedStyle:()=>({getPropertyValue:()=>''}),addEventListener:(key,fn,options)=>listeners.set(key,{fn,options}),removeEventListener:key=>listeners.delete(key),requestAnimationFrame:fn=>{frames.set(++id,fn);return id;},cancelAnimationFrame:key=>frames.delete(key)};
  return{win,doc,listeners,docListeners,media,frames,nodes,setTime:value=>now=value,resetDrawn:()=>drawn=0,drawn:()=>drawn,tick(time){now=time;const callbacks=[...frames.values()];frames.clear();callbacks.forEach(fn=>fn(time));}};
}

test('touch-only and reduced-motion environments create no canvas or pointer handler', () => {
  for(const options of [{coarse:true},{reduce:true}]){
    const f=browserFixture(options),dispose=initializeSparkleTrail(f);
    assert.equal(f.nodes.length,0);assert(!f.listeners.has('pointermove'));assert.equal(f.frames.size,0);
    dispose();
  }
});

test('canvas particles are capped, touch is ignored, idle frames stop and preference changes clean up', () => {
  const f=browserFixture(),dispose=initializeSparkleTrail({...f,random:()=>.5});
  assert.equal(f.nodes.length,1);assert.equal(f.frames.size,0);
  assert.equal(f.listeners.get('pointermove').options.passive,true);
  const move=f.listeners.get('pointermove').fn;
  move({pointerType:'touch',clientX:10,clientY:10});assert.equal(f.frames.size,0);
  for(let i=0;i<200;i++){f.setTime(i*40);move({pointerType:'mouse',isPrimary:true,clientX:i*30,clientY:100});}
  assert.equal(f.nodes.length,1);assert.equal(f.frames.size,1);
  f.resetDrawn();f.tick(200*40);
  assert(f.drawn()>0&&f.drawn()<=SPARKLE_LIMIT);
  f.tick(200*40+1200);assert.equal(f.frames.size,0);
  f.media.reduce.matches=true;f.media.reduce.changed();
  assert.equal(f.nodes.length,0);assert(!f.listeners.has('pointermove'));
  dispose();assert.equal(f.frames.size,0);
});

test('scroll and tab hiding clear active trails without intercepting interaction events', () => {
  const f=browserFixture(),dispose=initializeSparkleTrail(f),move=f.listeners.get('pointermove').fn;
  move({pointerType:'mouse',clientX:10,clientY:10});f.setTime(50);move({pointerType:'mouse',clientX:100,clientY:100});
  assert.equal(f.frames.size,1);f.listeners.get('scroll').fn();assert.equal(f.frames.size,0);
  assert(!f.listeners.has('click'));assert(!f.listeners.has('pointerdown'));
  f.setTime(100);move({pointerType:'mouse',clientX:10,clientY:10});f.setTime(150);move({pointerType:'mouse',clientX:100,clientY:100});
  assert.equal(f.frames.size,1);f.doc.hidden=true;f.docListeners.get('visibilitychange')();assert.equal(f.frames.size,0);
  dispose();
});
