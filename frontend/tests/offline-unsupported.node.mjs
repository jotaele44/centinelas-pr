import test from 'node:test';
import assert from 'node:assert/strict';
test('unsupported context stays explicitly not ready and pageshow/online/offline never throw',async t=>{
 const listeners={},status={setAttribute(){},style:{},dataset:{},isConnected:false};
 const document={createElement:()=>status,querySelector:()=>null,body:{prepend(){}},documentElement:{dataset:{}}};
 const window={isSecureContext:false,addEventListener:(name,fn)=>{listeners[name]=fn}};
 const stubs={document,window,navigator:{onLine:true},MutationObserver:class{observe(){}}};
 // Node defines some of these (navigator) as getters, so replace the property itself.
 for(const [name,value] of Object.entries(stubs)){
  const original=Object.getOwnPropertyDescriptor(globalThis,name);
  Object.defineProperty(globalThis,name,{value,configurable:true,writable:true});
  t.after(()=>original?Object.defineProperty(globalThis,name,original):delete globalThis[name]);
 }
 await import('../offline/offline-client.js');
 assert.equal(document.documentElement.dataset.offlineShellReady,'false');
 assert.match(document.documentElement.dataset.offlineShellError,/unsupported/);
 for(const event of ['pageshow','online','offline'])assert.doesNotThrow(listeners[event],event);
 assert.equal(document.documentElement.dataset.offlineShellReady,'false');
});
