import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
const script = await readFile(new URL('../extension/content.js',import.meta.url),'utf8');

async function player({music=false, enabled=true, incognito=false}={}) {
  const url = new URL('https://'+(music?'music':'www')+'.youtube.com/watch?v=AAAAAAAAAAA');
  const sent = [], events = {};
  const video = {paused:false,ended:false,currentTime:10,duration:180,playbackRate:1,readyState:4};
  const doc = {
    title:'คลิปทดสอบ - YouTube', hidden:false, ad:false,
    querySelector(selector) {
      if (selector.includes('.ad-showing')) return doc.ad?{}:null;
      if (selector.includes('.byline a') || selector.includes('#channel-name')) return {textContent:'ศิลปิน'};
      if (selector.includes('ytmusic-player-bar .title')) return {textContent:'เพลงที่กำลังเล่น'};
      if (selector==='ytmusic-player-bar') return {querySelector:key=>key.startsWith('img')?{src:'https://i.ytimg.com/vi/BBBBBBBBBBB/hqdefault.jpg'}:null};
      return null;
    },
    querySelectorAll:()=>[video],
    addEventListener(name,fn){events[name]=fn}
  };
  const window={addEventListener:doc.addEventListener};
  window.top=window;
  const chrome = {extension:{inIncognitoContext:incognito},runtime:{sendMessage:async message=>sent.push(message.media)},
    storage:{local:{get:async()=>({enabled})},onChanged:{addListener:fn=>events.prefs=fn}}};
  vm.runInNewContext(script,{window,document:doc,location:url,chrome,URL,navigator:{},
    setInterval:fn=>{events.timer=fn},clearInterval:()=>{},setTimeout:fn=>fn(),clearTimeout:()=>{}});
  await new Promise(r=>setImmediate(r));
  return {url,sent,video,events,doc};
}

test('Content script respects opt-in, incognito, pause, ads, navigation and pagehide',async()=>{
  const off=await player({enabled:false});
  off.events.playing();
  assert.equal(off.sent.length,0);
  assert.equal((await player({incognito:true})).sent.length,0);
  off.events.prefs({enabled:{newValue:true}},'local');
  assert.equal(off.sent.at(-1).title,'คลิปทดสอบ');
  off.video.paused=true;
  off.events.pause();
  assert.equal(off.sent.at(-1),null);
  off.video.paused=false;
  off.events.playing();
  assert.equal(off.sent.at(-1).videoId,'AAAAAAAAAAA');
  off.doc.ad=true;
  off.events.timer();
  assert.equal(off.sent.at(-1),null);
  off.doc.ad=false;
  off.url.href='https://www.youtube.com/shorts/CCCCCCCCCCC';
  off.events['yt-navigate-finish']();
  assert.equal(off.sent.at(-1).videoId,'CCCCCCCCCCC');
  off.events.pagehide();
  assert.equal(off.sent.at(-1),null);
  off.events.timer();
  assert.equal(off.sent.at(-1),null);
  off.events.pageshow();
  assert.equal(off.sent.at(-1).videoId,'CCCCCCCCCCC');
  off.url.href='https://www.youtube.com/results?search_query=private';
  off.events['yt-navigate-finish']();
  assert.equal(off.sent.at(-1),null);
});

test('Music detects title, artist and player art on a background browse page',async()=>{
  const {url,sent,events,doc}=await player({music:true});
  assert.equal(sent.at(-1).title,'เพลงที่กำลังเล่น');
  assert.equal(sent.at(-1).channel,'ศิลปิน');
  url.href='https://music.youtube.com/explore';
  doc.hidden=true;
  events.visibilitychange();
  assert.equal(sent.at(-1).videoId,'BBBBBBBBBBB');
  assert.equal(sent.at(-1).visible,false);
});

test('Live duration, changed speed, and ended video',async()=>{
  const {video,sent,events}=await player();
  video.duration=Infinity;
  video.playbackRate=2;
  events.ratechange();
  assert.equal(sent.at(-1).duration,null);
  assert.equal(sent.at(-1).rate,2);
  video.ended=true;
  events.ended();
  assert.equal(sent.at(-1),null);
});

test('Changing the popup language does not republish playback', async () => {
  const {sent,events} = await player();
  const before = sent.length;
  assert.ok(before > 0);
  events.prefs({language:{newValue:'en'}},'local');
  assert.equal(sent.length,before);
});
