import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
const bootstrap=html.match(/<script>\s*([\s\S]*?)<\/script>/)[1];
const fallback=html.match(/<script type="module"[^>]*onerror="([^"]+)"/)[1];

test('window load does not reveal finished hero text behind the fading logo', () => {
  const classes=new Set(),events=new Map();
  const context={document:{documentElement:{classList:{add:name=>classes.add(name),remove:name=>classes.delete(name)}}},
    matchMedia:()=>({matches:false}),window:{matchMedia:true,addEventListener:(name,fn)=>events.set(name,fn)}};
  vm.runInNewContext(bootstrap,context);
  assert(classes.has('motion-loading'));
  events.get('load')?.();
  assert(classes.has('motion-loading'),'Only the prepared page handoff may reveal the hero');
  vm.runInNewContext(fallback,context);
  assert(!classes.has('motion-loading'),'A failed module must still restore the static artwork');
});

test('reduced motion keeps the static hero visible without waiting for a reveal', () => {
  const classes=new Set();
  vm.runInNewContext(bootstrap,{document:{documentElement:{classList:{add:name=>classes.add(name)}}},
    matchMedia:()=>({matches:true}),window:{matchMedia:true,addEventListener:()=>{}}});
  assert.equal(classes.size,0);
});
