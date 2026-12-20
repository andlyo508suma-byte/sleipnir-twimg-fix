// ==UserScript==
// @name Chapi Global Overlay Filter
// @name:ja チャピ 全サイト巨大広告対策
// @description:ja 広告元・既知広告構造を確認した画面固定広告だけ隠す。普通の画像・漫画・リンクを保護。
// @include http://*/*
// @include https://*/*
// @version 1.0.0
// ==/UserScript==
(function(){
'use strict';
if(window.top!==window.self||/(^|\.)shonenjumpplus\.com$/i.test(location.hostname))return;
var marker='data-chapi-overlay-v1';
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
 var selectors=['iframe'];keywords.forEach(function(h){selectors.push('img[src*="'+h+'"]','img[data-src*="'+h+'"]');});
 var media=document.querySelectorAll(selectors.join(','));
 for(var i=0;i<media.length;i++){
  var m=media[i];
  if(m.closest('['+marker+']'))continue;
  if(!adMedia(m)&&m.tagName!=='IFRAME')continue;
  for(var n=m,k=0;n&&k<9&&n!==document.body&&n!==document.documentElement;n=n.parentElement,k++){
   if(allowed(n,m,w,h)){n.setAttribute(marker,'1');break;}
  }
 }
}
function queue(){if(!pending){pending=true;requestAnimationFrame(scan);}}
function start(){
 if(document.getElementById('chapi-global-overlay-v1'))return;
 var s=document.createElement('style');s.id='chapi-global-overlay-v1';
 s.textContent='['+marker+']{display:none!important}';
 (document.head||document.documentElement).appendChild(s);
 scan();
 new MutationObserver(queue).observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['src','data-src','style','id','class']});
 window.addEventListener('pageshow',queue);window.addEventListener('resize',queue);window.addEventListener('load',queue);
}
if(document.documentElement)start();else document.addEventListener('DOMContentLoaded',start);
})();