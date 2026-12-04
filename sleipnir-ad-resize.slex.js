// ==UserScript==
// @name Ad overlay size correction
// @name:ja 巨大広告サイズ補正
// @author Chapi
// @description Shrink oversized ad overlays and provide local diagnostics.
// @description:ja 巨大な固定広告の縮小と診断。外部通信なし。
// @include https://alfalfalfa.com/*
// @include https://*.alfalfalfa.com/*
// @version 1.1.0
// ==/UserScript==
(function(){
'use strict';
if(window.top!==window.self || window.__adResizeChapi)return;
window.__adResizeChapi=true;
var fixed=[], log=[], scheduled=false, mode='shrink';
var ad=/google_ads|googlesyndication|doubleclick|adservice|adnxs|adstir|admax|ad-generation|ad-generation|adingo|fluct|nend|i-mobile|imobile|microad|adingo|ad[-_](?:frame|banner|overlay|container|wrapper|slot)|(?:overlay|anchor|sticky)[-_]?ad|^ad$|advertisement/i;
function attr(e){return [e.id,typeof e.className==='string'?e.className:'',e.getAttribute('src'),e.getAttribute('title'),e.getAttribute('name'),e.getAttribute('data-ad-slot')?'ad-slot':''].join(' ');}
function viewport(){var v=window.visualViewport;return {w:v?v.width:innerWidth,h:v?v.height:innerHeight};}
function evidence(e){if(ad.test(attr(e)))return true;var a=e.querySelectorAll('iframe,ins,[data-ad-slot],[id],[class]');for(var i=0;i<Math.min(a.length,250);i++)if(ad.test(attr(a[i])))return true;return false;}
function scan(){scheduled=false;var v=viewport(), all=document.querySelectorAll('body *'), candidates=[];for(var i=0;i<all.length;i++){var e=all[i];if(e.id==='chapi-ad-control'||e.closest('#chapi-ad-control')||fixed.some(function(f){return f.e===e||f.e.contains(e);}))continue;var s=getComputedStyle(e);if(s.position!=='fixed'&&s.position!=='sticky'&&s.position!=='absolute')continue;var r=e.getBoundingClientRect();if(r.width<v.w*.55||r.height<v.h*.25||r.bottom<v.h*.65||r.top>v.h||r.bottom<0||s.visibility==='hidden'||s.display==='none')continue;if(e.matches('body,html,main,article,header,nav,footer')||e.querySelector('article,main'))continue;var bottom=Math.abs(r.bottom-v.h)<v.h*.20;var overlay=(s.position==='fixed'||s.position==='sticky'||(s.position==='absolute'&&Number(s.zIndex)>=10))&&bottom&&r.width>=v.w*.80&&r.height>=v.h*.28;var media=e.matches('iframe,img,video,canvas')||!!e.querySelector('iframe,img,video,canvas');if(!evidence(e)&&!(overlay&&media))continue;candidates.push({e:e,r:r});}
candidates.forEach(function(c){if(candidates.some(function(p){return p!==c&&p.e.contains(c.e);}))return;var e=c.e,r=c.r,scale=Math.min(1,v.w*.45/r.width,v.h*.18/r.height);if(scale>=1)return;var old=e.getAttribute('style');fixed.push({e:e,old:old});log.push({tag:e.tagName,id:e.id,cls:String(e.className).slice(0,100),width:Math.round(r.width),height:Math.round(r.height),scale:scale});var s=getComputedStyle(e);if(mode==='hide'){e.style.setProperty('display','none','important');return;}var origin=r.left+r.width/2>v.w*.65?'right bottom':r.left+r.width/2<v.w*.35?'left bottom':'center bottom';e.style.setProperty('transform-origin',origin,'important');e.style.setProperty('transform','scale('+scale+') '+(s.transform==='none'?'':s.transform),'important');});update();}
function queue(){if(!scheduled){scheduled=true;setTimeout(scan,180);}}
function restore(){fixed.forEach(function(f){if(f.old===null)f.e.removeAttribute('style');else f.e.setAttribute('style',f.old);});fixed=[];}
function update(){var b=document.getElementById('chapi-ad-toggle');if(b)b.textContent='広告補正 v1.1 '+fixed.filter(function(f){return f.e.isConnected;}).length;}
function start(){var p=document.createElement('div');p.id='chapi-ad-control';p.style.cssText='position:fixed;top:12%;right:0;z-index:2147483647;font:12px sans-serif;background:#263238;color:white;padding:4px;border-radius:5px;';var b=document.createElement('button');b.id='chapi-ad-toggle';b.textContent='広告補正 v1.1 0';p.appendChild(b);b.onclick=function(){var v=viewport();var report=JSON.stringify({viewport:v,inner:[innerWidth,innerHeight],screen:[screen.width,screen.height],dpr:devicePixelRatio,zoom:window.visualViewport?visualViewport.scale:null,ua:navigator.userAgent,viewportMeta:(document.querySelector('meta[name=viewport]')||{}).content,mode:mode,ads:log.slice(-15),bottomLayers:[.25,.5,.75].map(function(x){return document.elementsFromPoint(v.w*x,v.h*.8).slice(0,6).map(function(e){var r=e.getBoundingClientRect(),s=getComputedStyle(e);return {tag:e.tagName,id:e.id,cls:String(e.className).slice(0,100),position:s.position,z:s.zIndex,rect:[r.x,r.y,r.width,r.height].map(Math.round)};});})},null,2);var choice=prompt('診断情報（長押しでコピー可能）\nモード変更: 1=縮小 2=非表示 3=解除',report);if(choice==='1'||choice==='2'||choice==='3'){restore();mode=choice==='2'?'hide':'shrink';if(choice==='3'){observer.disconnect();clearInterval(timer);p.remove();}else queue();}};document.body.appendChild(p);observer=new MutationObserver(function(records){if(records.some(function(m){return !p.contains(m.target);}))queue();});observer.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['style','class','src']});timer=setInterval(queue,2500);window.addEventListener('resize',queue);queue();}
var observer,timer;if(document.body)start();else document.addEventListener('DOMContentLoaded',start);
})();
