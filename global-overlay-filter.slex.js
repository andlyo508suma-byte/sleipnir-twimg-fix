// ==UserScript==
// @name Chapi Global Overlay Filter
// @name:ja チャピ 全サイト巨大広告対策
// @description:ja 広告元・既知広告構造を確認した画面固定広告・確認済みスライド広告を隠す。普通の画像・漫画・リンクを保護。
// @include http://*/*
// @include https://*/*
// @version 1.1.0
// ==/UserScript==
(function(){
'use strict';
if(window.top!==window.self||/(^|\.)shonenjumpplus\.com$/i.test(location.hostname))return;
var marker='data-chapi-overlay-v1', inlineMarker='data-chapi-lmadps-v1';
function adHost(src){
 try{
  var h=new URL(src,location.href).hostname.toLowerCase();
  return ['doubleclick.net','googlesyndication.com','adservice.google.com','adnxs.com','adstir.com','adingo.jp','re-n-ai.com'].some(function(a){return h===a||h.slice(-a.length-1)==='.'+a;});
 }catch(e){return false;}
}
function randomFamily(f,o){
 if(f.tagName!=='IFRAME'||!/^img_[a-z0-9]{25,}$/i.test(o.id||''))return false;
 var src=f.getAttribute('src')||'';
 if(src&&src!=='about:blank')return false;
 for(var n=f.parentElement;n&&n!==o;n=n.parentElement){
  if(n.tagName!=='SPAN')continue;
  var id=n.id||'';
  if(/^[a-z0-9]{14,}$/i.test(id)&&String(n.getAttribute('class')||'').split(/\s+/).some(function(c){return /^[a-z0-9]{14,}$/i.test(c)&&c!==id&&c.slice(0,9)===id.slice(0,9);}))return true;
 }
 return false;
}
function adMedia(m){
 var id=m.id||'';
 if(m.tagName==='IFRAME'&&/^(google_ads_iframe_|aswift_\d|bnc_ad_)/.test(id))return true;
 return ['src','data-src'].some(function(a){var v=m.getAttribute(a);return !!v&&adHost(v);});
}
// LMADPS: confirmed from the Android device's actual DOM.
// Match the image host AND click host; collapse only the dedicated ad wrapper.
function hostIs(v,h){
 try{return new URL(v,location.href).hostname.toLowerCase()===h;}catch(e){return false;}
}
function lmadpsImage(m){
 return m.tagName==='IMG'&&['src','data-src'].some(function(a){
  var v=m.getAttribute(a);return !!v&&hostIs(v,'img.lmadps.jp');
 });
}
function lmadpsLink(m){
 var a=m.closest('a[href]');
 return a&&hostIs(a.getAttribute('href'),'tck.lmadps.jp');
}
function inlineSlot(m){
 if(!lmadpsImage(m)||!lmadpsLink(m))return null;
 var delivery=null,wrap=null;
 for(var n=m.parentElement,k=0;n&&k<10&&n!==document.body&&n!==document.documentElement;n=n.parentElement,k++){
  if(n.tagName!=='DIV')continue;
  if(/^gn_delivery_[0-9]+_[a-z0-9]+$/i.test(n.id||''))delivery=n;
  var classes=String(n.getAttribute('class')||'').split(/\s+/);
  if(delivery&&classes.some(function(c){return /^smac-wrap-[0-9]+$/.test(c);})){wrap=n;break;}
 }
 function isolated(o){
  if(!o||o.querySelector('article,main,nav,header,footer,form,input,textarea,video,canvas,iframe,dialog,[role="dialog"]'))return false;
  var imgs=o.querySelectorAll('img');
  for(var i=0;i<imgs.length;i++)if(!lmadpsImage(imgs[i])||!lmadpsLink(imgs[i]))return false;
  return true;
 }
 if(isolated(wrap))return wrap;
 if(isolated(delivery))return delivery;
 return m;
}
function geometry(r,s,w,h){
 var z=Number(s.zIndex);
 return s.position==='fixed'&&isFinite(z)&&z>=1000&&r.width>=w*.65&&r.height>=50&&r.height<=h*.86&&r.left<=w*.2&&r.right>=w*.8&&Math.abs(r.bottom-h)<=Math.max(48,h*.11);
}
function allowed(o,m,w,h){
 if(!o||o.tagName==='BODY'||o.tagName==='HTML'||!/^(DIV|ASIDE|SECTION|IFRAME|INS)$/.test(o.tagName))return false;
 if(o.closest('dialog,[role="dialog"],[aria-modal="true"]')||o.querySelector('article,main,form,input,textarea,video,canvas,dialog,[role="dialog"],[aria-modal="true"]'))return false;
 if(!geometry(o.getBoundingClientRect(),getComputedStyle(o),w,h))return false;
 if(!(adMedia(m)||(Number(getComputedStyle(o).zIndex)>=2147483640&&randomFamily(m,o))))return false;
 var r=o.getBoundingClientRect(),q=m.getBoundingClientRect();
 if(q.width<r.width*.60||q.height<r.height*.55)return false;
 // Do not hide a site container with unrelated media or ordinary navigation.
 var others=o.querySelectorAll('iframe,img,video,canvas');
 for(var j=0;j<others.length;j++){
  var x=others[j];if(x===m||adMedia(x))continue;
  var k=x.getBoundingClientRect();if(k.width>48&&k.height>48)return false;
 }
 if(o.querySelector('nav,header,footer'))return false;
 return true;
}
var pending=false;
function scan(){
 pending=false;
 var w=document.documentElement.clientWidth||innerWidth,h=innerHeight;
 var keywords=['doubleclick.net','googlesyndication.com','adservice.google.com','adnxs.com','adstir.com','adingo.jp','re-n-ai.com'];
 var selectors=['iframe','img[src*="lmadps.jp"]','img[data-src*="lmadps.jp"]'];keywords.forEach(function(h){selectors.push('img[src*="'+h+'"]','img[data-src*="'+h+'"]');});
 var media=document.querySelectorAll(selectors.join(','));
 for(var i=0;i<media.length;i++){
  var m=media[i];
  if(m.closest('['+marker+'],['+inlineMarker+']'))continue;
  var slot=inlineSlot(m);
  if(slot){slot.setAttribute(inlineMarker,'1');continue;}
  if(!adMedia(m)&&m.tagName!=='IFRAME')continue;
  for(var n=m,k=0;n&&k<9&&n!==document.body&&n!==document.documentElement;n=n.parentElement,k++){
   if(allowed(n,m,w,h)){n.setAttribute(marker,'1');break;}
  }
 }
}
function queue(){if(!pending){pending=true;requestAnimationFrame(scan);}}
function start(){
 if(document.getElementById('chapi-global-overlay-v11'))return;
 var s=document.createElement('style');s.id='chapi-global-overlay-v11';
 s.textContent='['+marker+'],['+inlineMarker+']{display:none!important}';
 // Known dedicated slot on Anige only: hide it before the slides render.
 if(/^(www\.)?anige-sokuhouvip\.com$/i.test(location.hostname))s.textContent+=' .smac-wrap-18971{display:none!important}';
 (document.head||document.documentElement).appendChild(s);
 scan();
 new MutationObserver(queue).observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['src','data-src','href','style','id','class']});
 window.addEventListener('pageshow',queue);window.addEventListener('resize',queue);window.addEventListener('load',queue);
}
if(document.documentElement)start();else document.addEventListener('DOMContentLoaded',start);
})();