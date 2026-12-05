// ==UserScript==
// @name Ad overlay size correction
// @name:ja 巨大広告サイズ補正
// @author Chapi
// @description Shrink oversized ad overlays and provide local diagnostics.
// @description:ja 巨大な固定広告の縮小と診断。外部通信なし。
// @include https://*/*
// @include http://*/*
// @version 1.7.0
// ==/UserScript==
(function(){
'use strict';
if(window.top!==window.self)return;
if(document.getElementById('chapi-ad-control'))return;
var fixed=[], log=[], scheduled=false, mode='auto', stopped=false;
var knownSite=/(^|\.)alfalfalfa\.com$/i.test(location.hostname);
var ad=/google_ads|googlesyndication|doubleclick|adservice|adnxs|adstir|admax|ad-generation|ad-generation|adingo|fluct|nend|i-mobile|imobile|microad|adingo|ad[-_](?:frame|banner|overlay|container|wrapper|slot)|(?:overlay|anchor|sticky)[-_]?ad|^ad$|advertisement/i;
function attr(e){return [e.id,typeof e.className==='string'?e.className:'',e.getAttribute('src'),e.getAttribute('title'),e.getAttribute('name'),e.getAttribute('data-ad-slot')?'ad-slot':''].join(' ');}
function viewport(){var v=window.visualViewport;return {w:v?v.width:innerWidth,h:v?v.height:innerHeight};}
function evidence(e){if(ad.test(attr(e)))return true;var a=e.querySelectorAll('iframe,ins,[data-ad-slot],[id],[class]');for(var i=0;i<Math.min(a.length,250);i++)if(ad.test(attr(a[i])))return true;return false;}

var anige=/(^|\.)anige-sokuhouvip\.com$/i.test(location.hostname);
var adultUrl=/(?:^|[./])(?:fanza\.co\.jp|fanza\.jp|dmm\.co\.jp|dmm\.com|dmm\.bz|dmm\.games|dmm\.ad|dmm\.tv)(?:[/:?#]|$)|(?:pics|affiliate|ad)\.dmm\.|(?:^|[./])(?:adult|fanza)[-_]?(?:ad|banner)|al\.dmm\.co\.jp/i;

function anigeRules(){
 if(!anige)return;
 var css='#top_center,#top_center2,#top_center3,#top_center4,#top_center5,.top_center4{display:none!important;max-height:0!important;min-height:0!important;margin:0!important;padding:0!important;}';
 var st=document.getElementById('chapi-anige-css');
 if(!st){st=document.createElement('style');st.id='chapi-anige-css';st.textContent=css;(document.head||document.documentElement).appendChild(st);}
}

function topBannerScan(){
 if(!anige||mode==='shrink')return;
 var w=viewport().w;
 var list=document.querySelectorAll('img,iframe,canvas,object,embed');
 for(var i=0;i<list.length;i++){
  var e=list[i],r=e.getBoundingClientRect(),y=r.top+(window.scrollY||0);
  if(r.width<w*.78||r.height<r.width*.48||r.height>r.width*1.5||y<25||y>Math.min(650,w*1.35))continue;
  if(e.closest('article,main article,nav,form,dialog,[role=dialog],#chapi-ad-control')||fixed.some(function(f){return f.e===e||f.e.contains(e);}))continue;
  var a=e.closest('a'), node=e;
  if(a&&a.querySelectorAll('img,iframe,canvas,object,embed').length===1&&a.textContent.trim().length<20)node=a;
  // Do not hide a linked site logo or an article link.
  if(a){var href=a.getAttribute('href')||'';if(/^(?:#|\/(?:$|blog-entry|archives))/.test(href)||/anige-sokuhouvip\.com\/(?:$|blog-entry|archives)/i.test(href))continue;}
  if(e.tagName==='IMG'&&/logo|header|title/i.test((e.id||'')+' '+(e.getAttribute('alt')||'')+' '+(e.getAttribute('src')||'')))continue;
  var p=node.parentElement;
  if(p&&!p.matches('html,body,main,article,header,nav,footer')&&p.querySelectorAll('img,iframe,canvas,object,embed').length===1&&p.textContent.trim().length<15&&p.getBoundingClientRect().height<=r.height+35)node=p;
  fixed.push({e:node,old:node.getAttribute('style')});log.push({tag:node.tagName,id:node.id,reason:'top-banner geometry',width:Math.round(r.width),height:Math.round(r.height),y:Math.round(y)});
  node.style.setProperty('display','none','important');
 }
}

function adultScan(){
 if(!anige)return;
 var targets=document.querySelectorAll('#top_center, a[href],iframe[src],img[src],img[data-src],object[data]');
 for(var i=0;i<targets.length;i++){
  var el=targets[i];
  if(el.closest('#chapi-ad-control')||fixed.some(function(f){return f.e===el||f.e.contains(el);}))continue;
  var dedicated=el.id==='top_center';
  var u=['href','src','data-src','data'].map(function(k){return el.getAttribute(k)||'';}).join(' ');
  if(!dedicated&&!adultUrl.test(u))continue;
  if(!dedicated&&el.tagName==='A'&&!el.querySelector('img,iframe,picture,canvas,video'))continue;
  var node=el;
  if(!dedicated&&el.tagName==='IMG'){
   var a=el.closest('a');if(a&&a.querySelectorAll('img').length===1&&a.textContent.trim().length<25)node=a;
  }
  if(node.matches('html,body,main,article,nav,header,footer')||node.querySelector('article,main,form,input,textarea,select'))continue;
  var p=node.parentElement;
  for(var j=0;j<3&&p;j++,p=p.parentElement){
   if(p.matches('html,body,main,article,nav,header,footer')||p.querySelector('article,main,form,input,textarea,select')||p.textContent.trim().length>55)break;
   var s=getComputedStyle(p);
   if(s.position==='fixed'||s.position==='sticky'||(s.position==='absolute'&&Number(s.zIndex)>=10)||/ad[-_ ]|banner|affiliate/i.test(attr(p)))node=p;
   else break;
  }
  if(fixed.some(function(f){return f.e===node||f.e.contains(node);}))continue;
  fixed.push({e:node,old:node.getAttribute('style')});
  log.push({tag:node.tagName,id:node.id,reason:'site-ad'});
  node.style.setProperty('display','none','important');
 }
}

var errors=[];
function safe(fn){try{fn();}catch(e){errors.push(String(e));if(errors.length>10)errors.shift();}}
function scan(){scheduled=false;if(stopped)return;fixed=fixed.filter(function(f){return f.e.isConnected;});if(mode!=='shrink'){safe(anigeRules);safe(adultScan);}var v=viewport(), all=document.querySelectorAll('body *'), candidates=[];for(var i=0;i<all.length;i++){var e=all[i];if(e.id==='chapi-ad-control'||e.closest('#chapi-ad-control')||fixed.some(function(f){return f.e===e||f.e.contains(e);}))continue;var s=getComputedStyle(e);if(s.position!=='fixed'&&s.position!=='sticky'&&s.position!=='absolute')continue;var r=e.getBoundingClientRect();if(r.width<v.w*(anige ? 0.65 : 0.55)||r.height<v.h*(anige ? 0.09 : 0.25)||r.bottom<v.h*.65||r.top>v.h||r.bottom<0||s.visibility==='hidden'||s.display==='none')continue;if(e.matches('body,html,main,article,header,nav,footer,dialog,[role=dialog],[role=alertdialog]')||e.closest('dialog,[role=dialog],[role=alertdialog],form')||e.querySelector('article,main,form,input,textarea,select,[contenteditable=true],video,audio'))continue;var bottom=Math.abs(r.bottom-v.h)<v.h*.20;var overlay=(s.position==='fixed'||s.position==='sticky'||(s.position==='absolute'&&Number(s.zIndex)>=10))&&bottom&&r.width>=v.w*.80&&r.height>=v.h*(anige ? 0.09 : 0.28);var media=e.matches('iframe,img,video,canvas')||!!e.querySelector('iframe,img,video,canvas');var confirmed=evidence(e);if(!confirmed&&!(overlay&&media&&(knownSite||anige||e.matches('iframe')||e.querySelector('iframe'))))continue;candidates.push({e:e,r:r,confirmed:confirmed,overlay:overlay});}
candidates.forEach(function(c){if(candidates.some(function(p){return p!==c&&p.e.contains(c.e);}))return;var e=c.e,r=c.r,scale=Math.min(1,v.w*.45/r.width,v.h*.18/r.height);if(scale>=1&&!(anige&&c.overlay&&mode!=='shrink'))return;var old=e.getAttribute('style');fixed.push({e:e,old:old});log.push({tag:e.tagName,id:e.id,cls:String(e.className).slice(0,100),width:Math.round(r.width),height:Math.round(r.height),scale:scale});var s=getComputedStyle(e);if(mode==='hide'||(mode==='auto'&&(c.confirmed||((knownSite||anige)&&c.overlay)))){e.style.setProperty('display','none','important');return;}var origin=r.left+r.width/2>v.w*.65?'right bottom':r.left+r.width/2<v.w*.35?'left bottom':'center bottom';e.style.setProperty('transform-origin',origin,'important');e.style.setProperty('transform','scale('+scale+') '+(s.transform==='none'?'':s.transform),'important');});safe(topBannerScan);update();}
function queue(){if(!stopped&&!scheduled){scheduled=true;setTimeout(function(){safe(scan);},180);}}
function restore(){var st=document.getElementById('chapi-anige-css');if(st)st.remove();fixed.forEach(function(f){if(f.old===null)f.e.removeAttribute('style');else f.e.setAttribute('style',f.old);});fixed=[];}
function update(){var b=document.getElementById('chapi-ad-toggle');if(b){var n=fixed.filter(function(f){return f.e.isConnected;}).length;b.textContent='広告補正 v1.7 '+n;var p=document.getElementById('chapi-ad-control');if(p)p.style.display=(knownSite||anige||n)?'':'none';}}
function start(){var p=document.createElement('div');p.id='chapi-ad-control';p.style.cssText='position:fixed;top:12%;right:0;z-index:2147483647;font:12px sans-serif;background:#263238;color:white;padding:4px;border-radius:5px;';var b=document.createElement('button');b.id='chapi-ad-toggle';b.textContent='広告補正 v1.7 0';p.appendChild(b);b.onclick=function(){var v=viewport();var report=JSON.stringify({viewport:v,inner:[innerWidth,innerHeight],screen:[screen.width,screen.height],dpr:devicePixelRatio,zoom:window.visualViewport?visualViewport.scale:null,ua:navigator.userAgent,viewportMeta:(document.querySelector('meta[name=viewport]')||{}).content,mode:mode,errors:errors.slice(),ads:log.slice(-15),topLayers:[.22,.35,.48].map(function(y){return document.elementsFromPoint(v.w*.5,v.h*y).slice(0,8).map(function(e){var r=e.getBoundingClientRect();return {tag:e.tagName,id:e.id,cls:String(e.className).slice(0,80),rect:[r.left,r.top,r.width,r.height].map(Math.round)};});}),bottomLayers:[.25,.5,.75].map(function(x){return document.elementsFromPoint(v.w*x,v.h*.8).slice(0,6).map(function(e){var r=e.getBoundingClientRect(),s=getComputedStyle(e);return {tag:e.tagName,id:e.id,cls:String(e.className).slice(0,100),position:s.position,z:s.zIndex,rect:[r.x,r.y,r.width,r.height].map(Math.round)};});})},null,2);var choice=prompt('診断情報（長押しでコピー可能）\nモード変更: 0=自動 1=縮小 2=非表示 3=解除',report);if(choice==='0'||choice==='1'||choice==='2'||choice==='3'){restore();mode=choice==='2'?'hide':choice==='1'?'shrink':'auto';if(choice==='3'){stopped=true;observer.disconnect();clearInterval(timer);window.removeEventListener('resize',queue);p.remove();}else queue();}};document.documentElement.appendChild(p);if(!knownSite&&!anige)p.style.display='none';observer=new MutationObserver(function(records){if(records.some(function(m){return !p.contains(m.target);}))queue();});observer.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['style','class','src','href','data-src']});timer=setInterval(queue,2500);window.addEventListener('resize',queue);queue();}
var observer,timer;function boot(){if(!document.body||!document.documentElement)return;if(!document.getElementById('chapi-ad-control'))safe(start);}
boot();document.addEventListener('DOMContentLoaded',boot);window.addEventListener('load',boot);setTimeout(boot,1000);setTimeout(boot,3000);
})();
