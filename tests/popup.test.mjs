import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFile } from 'node:fs/promises';

const read = file => readFile(new URL('../extension/' + file, import.meta.url), 'utf8');
const scripts = (await Promise.all(['catalog.js','language.js','popup.js'].map(read))).join('\n');

// Exercise the popup's own handlers using a small DOM and persistent storage double.
async function openPopup(prefs, language, initial = null) {
  let reply = initial, poll;
  const nodes = new Map(), messages = [];
  const element = () => ({
    children: [], dataset: {}, classList: {toggle(){}},
    get firstElementChild() { return this.children[0] || null; },
    removeAttribute(key) { delete this[key]; },
    append(...items) { this.children.push(...items); },
    insertBefore(item) { this.append(item); },
    replaceChildren() { this.children = []; },
    setAttribute(key, value) { this[key] = value; },
    addEventListener(type, handler) { this[type] = handler; },
    querySelector() { return get('platform'); },
    querySelectorAll(selector) { return selector === 'button' ? this.children : []; },
    closest() { return this; }, hidePopover(){}, focus(){}
  });
  function get(id) {
    if (!nodes.has(id)) nodes.set(id, element());
    return nodes.get(id);
  }
  const document = {
    documentElement:{}, getElementById:get, createElement:element,
    querySelectorAll: sel => sel === '[data-msg]' ? get('moods').children.map(b=>b.children[1]) : []
  };
  const chrome = {
    i18n:{getUILanguage:()=>language},
    storage:{local:{get:async defaults=>({...defaults,...prefs}),set:async patch=>Object.assign(prefs,patch)}},
    runtime:{sendMessage:async msg=>{ messages.push(msg.kind); return reply; }}
  };
  vm.runInNewContext(scripts,{document,chrome,setInterval(fn){ poll = fn; }});
  await new Promise(resolve=>setImmediate(resolve));
  const menu=get('moods');
  async function update(next) {
    reply = next;
    poll();
    await new Promise(resolve=>setImmediate(resolve));
  }
  return { get, messages, update, options:menu.children, choose:index=>menu.click({target:menu.children[index]}) };
}

test('Hide icon is second, persists when reopened, and leaves a usable localized trigger', async()=>{
  const prefs={};
  const popup=await openPopup(prefs,'en');
  assert.deepEqual(popup.options.slice(0,3).map(b=>b.children[1].textContent),['Platform logo','Hide icon','Happy']);
  await popup.choose(1);
  assert.equal(prefs.mood,'no_icon');
  assert.equal(popup.messages.at(-1),'mood');
  const reopened=await openPopup(prefs,'th');
  assert.equal(reopened.options[1].children[1].textContent,'ซ่อนไอคอน');
  assert.equal(reopened.options[1]['aria-pressed'],'true');
  assert.equal(reopened.get('mood').disabled,false);
  assert.match(reopened.get('mood')['aria-label'],/ซ่อนไอคอน/);
  assert.equal(reopened.get('face').hidden,false);
  const src=reopened.get('face').children[0].src;
  assert.equal(src,'icons/moods/mamo_no_icon.svg');
  assert.match(await read(src),/<svg /);
  assert.match(await read('popup.html'),/id="mood" popovertarget="moods"/);
  await reopened.choose(0);
  assert.equal(prefs.mood,'');
  assert.equal(reopened.get('platform').hidden,false);
});

const thumb = id => 'https://i.ytimg.com/vi/'+id+'/mqdefault.jpg';
function playback(artwork, platform='youtube', position=15) {
  return {status:{mode:'full',published:true,discordConnected:true,playing:{
    platform,artwork,position,duration:125,title:'Shared title',channel:'Artist',listening:platform==='music'
  }}};
}

test('Preview follows track changes while polls, mood changes and progress preserve the current image',async()=>{
  const prefs={enabled:true,links:true};
  const first=thumb('abcdefghijk'), second=thumb('12345678901');
  const {get,update,choose}=await openPopup(prefs,'en',playback(first));
  const frame=get('artwork'), image=frame.firstElementChild;
  assert.equal(image.src,first);
  assert.equal(image.referrerPolicy,'no-referrer');
  assert.equal(image.hidden,true);
  image.load();
  assert.equal(image.hidden,false);
  await update(playback(first,'youtube',21));
  assert.equal(frame.firstElementChild,image);
  assert.equal(get('progress').value,21);
  assert.equal(get('end').textContent,'2:05');
  await choose(1);
  assert.equal(frame.firstElementChild,image);
  assert.equal(get('face').firstElementChild.src,'icons/moods/mamo_no_icon.svg');
  await update(playback(second,'music',3));
  const song=frame.firstElementChild;
  assert.equal(song.src,second);
  assert.equal(song.hidden,true);
  assert.equal(image.src,undefined);
  image.load();
  assert.equal(song.hidden,true);
  song.load();
  image.error();
  assert.equal(song.hidden,false);
  assert.equal(get('progress').value,3);
  await choose(2);
  assert.equal(get('face').firstElementChild.src,'icons/moods/mamo_happy.svg');
  assert.equal(frame.firstElementChild,song);
  await update(playback(first,'music'));
  assert.equal(frame.firstElementChild.src,first);
  await update({status:{playing:null}});
  assert.equal(frame.children.length,0);
});

test('Preview fails closed, avoids repeated failed loads and recovers on a new track',async()=>{
  const bad=thumb('abcdefghijk');
  const {get,update}=await openPopup({enabled:true,links:true},'th',playback(bad));
  const frame=get('artwork'), image=frame.firstElementChild;
  image.error();
  assert.equal(image.hidden,true);
  await update(playback(bad));
  assert.equal(frame.firstElementChild,image);
  for(const url of [undefined,'https://example.com/vi/abcdefghijk/mqdefault.jpg',bad+'?extra=1', 'data:image/png;base64,aaaa']) {
    await update(playback(url));
    assert.equal(frame.children.length,0);
  }
  await update(playback(thumb('AAAAAAAAAAA')));
  frame.firstElementChild.load();
  assert.equal(frame.firstElementChild.hidden,false);
  await update(null);
  assert.equal(frame.children.length,0);
});

test('Both privacy controls suppress requests and clear in-flight art before saving',async()=>{
  const result=playback(thumb('abcdefghijk'));
  for (const key of ['enabled','links']) {
    const prefs={enabled:true,links:true};
    const off=await openPopup({...prefs,[key]:false},'en',result);
    assert.equal(off.get('artwork').children.length,0);
    const {get,update}=await openPopup(prefs,'en',result);
    const frame=get('artwork'), old=frame.firstElementChild;
    get(key).checked=false;
    get('controls').change();
    assert.equal(frame.children.length,0);
    assert.equal(old.src,undefined);
    old.load();
    await update(result);
    assert.equal(frame.children.length,0);
  }
});
