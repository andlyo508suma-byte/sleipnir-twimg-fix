// ==UserScript==
// @name:ja チャピ アニゲー限定診断
// @name Anige read-only diagnostic
// @include http://www.anige-sokuhouvip.com/*
// @include https://www.anige-sokuhouvip.com/*
// @include http://anige-sokuhouvip.com/*
// @include https://anige-sokuhouvip.com/*
// @version 1.2.0
// ==/UserScript==
(function(){
'use strict';
if(window.top!==window.self||! /^(www\.)?anige-sokuhouvip\.com$/i.test(location.hostname))return;
function url(v){try{var u=new URL(v,location.href);return u.hostname+u.pathname.slice(0,100);}catch(e){return '';}}
function host(v){try{return new URL(v,location.href).hostname;}catch(e){return '';}}
function info(e){
 var r=e.getBoundingClientRect(),s=getComputedStyle(e);
 var o={tag:e.tagName,id:e.id||'',cls:String(e.getAttribute('class')||'').slice(0,150),rect:[r.x,r.y,r.width,r.height].map(Math.round),pos:s.position,z:s.zIndex,display:s.display,visibility:s.visibility};
 ['src','href','data-src'].forEach(function(k){var v=e.getAttribute(k);if(v)o[k]=url(v);});
 return o;
}
function chain(e){var a=[];for(var i=0;e&&e!==document.body&&i<8;e=e.parentElement,i++)a.push(info(e));return a;}
function slot(e){return e.closest('[class*="smac-wrap-"],.rn-slot,div[id^="bnc_ad_"],[id^="gn_delivery_"]')||e;}
function group(e){
 var s=slot(e);
 return s.closest('[class*="smac-wrap-"]')||s;
}
function status(){
 var ids=['chapi-global-overlay-v1','chapi-global-overlay-v11','chapi-global-overlay-v12','chapi-rn-ad-filter-v2','chapi-confirmed-ad-only-v2','chapi-early-ad-filter-v1'];
 var rules=ids.map(function(id){var s=document.getElementById(id);return {id:id,present:!!s,cssActive:!!(s&&s.sheet)};});
 var n=document.querySelectorAll('[class*="smac-wrap-"],.rn-slot,div[id^="bnc_ad_"],div[id^="gn_delivery_"]'),a=[];
 for(var i=0;i<n.length&&a.length<32;i++){
  var e=n[i];if(group(e)!==e)continue;
  var o=info(e);o.adMarked=e.hasAttribute('data-chapi-lmadps-v1')||e.hasAttribute('data-chapi-overlay-v1');a.push(o);
 }
 return {styles:rules,knownSlots:a};
}
function collect(){
 var nodes=document.querySelectorAll('img,iframe,canvas,object,video'),rows=[],seen=[];
 for(var i=0;i<nodes.length;i++){
  var e=nodes[i],r=e.getBoundingClientRect(),g=group(e);
  var src=e.getAttribute('src')||e.getAttribute('data-src')||'',a=e.closest('a[href]');
  var sh=host(src),ah=a?host(a.getAttribute('href')):'';
  var known=g!==e||/(^|\.)(lmadps\.jp|re-n-ai\.com|doubleclick\.net|googlesyndication\.com)$/.test(sh);
  var large=r.width>=innerWidth*.35&&r.height>=60;
  var external=!!ah&&ah!==location.hostname&&ah!==sh;
  if(!known&&!large)continue;
  if(seen.indexOf(g)!==-1)continue;seen.push(g);
  var visible=r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth;
  var score=(known?100:0)+(visible?35:0)+(e.tagName==='IFRAME'?20:0)+(external?15:0);
  rows.push({score:score,element:e});
 }
 rows.sort(function(a,b){return b.score-a.score;});
 return {version:'1.2.0',host:location.hostname,path:location.pathname,viewport:[innerWidth,innerHeight],filterStatus:status(),totalCandidates:rows.length,media:rows.slice(0,20).map(function(x){return chain(x.element);})};
}
function start(){
 if(document.getElementById('chapi-anige-diag-v12'))return;
 var b=document.createElement('button');b.id='chapi-anige-diag-v12';b.type='button';b.textContent='広告情報取得';
 b.style.cssText='display:block!important;position:fixed!important;right:4px!important;top:25%!important;z-index:2147483647!important;background:white!important;color:black!important;padding:8px!important;font-size:13px!important;visibility:visible!important;opacity:1!important';
 b.onclick=function(){
  var t=document.createElement('textarea');t.value=JSON.stringify(collect(),null,1);t.readOnly=true;
  t.style.cssText='position:fixed;top:8%;left:3%;width:94%;height:55vh;z-index:2147483647;background:white;color:black;font-size:12px';document.body.appendChild(t);t.focus();t.select();
  try{document.execCommand('copy');}catch(e){}
  b.textContent='閉じる';b.onclick=function(){t.remove();b.remove();};
 };
 document.documentElement.appendChild(b);
}
if(document.body)start();else document.addEventListener('DOMContentLoaded',start);
})();
