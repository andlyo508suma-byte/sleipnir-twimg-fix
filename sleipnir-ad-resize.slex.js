// ==UserScript==
// @name Ad overlay size correction
// @name:ja 巨大広告サイズ補正
// @author Chapi
// @description:ja 広告と確認できる要素のみ非表示。漫画・動画・閲覧領域を保護。
// @include https://*/*
// @include http://*/*
// @version 2.0.0
// ==/UserScript==
(function(){
'use strict';
function protectedHost(host){return /(^|\.)shonenjumpplus\.com$/i.test(host);}
if(protectedHost(location.hostname)||window.top!==window.self)return;
var hosts=['googlesyndication.com','doubleclick.net','adservice.google.com','re-n-ai.com','adnxs.com','adstir.com','adingo.jp'];
function adSource(src){
 var m=/^(?:https?:)?\/\/([a-z0-9.-]+)(?::\d+)?(?:[/?#]|$)/i.exec(src||'');
 if(!m)return false;
 var host=m[1].toLowerCase();
 return hosts.some(function(h){return host===h||host.slice(-(h.length+1))==='.'+h;});
}
function confirmed(tag,id,cls,src){
 if(tag==='IFRAME'&&/^(google_ads_iframe_(?:\/)?\d|aswift_\d)/.test(id))return true;
 if(tag==='INS'&&cls.split(/\s+/).indexOf('adsbygoogle')>=0)return true;
 return (tag==='IMG'||tag==='IFRAME')&&adSource(src);
}
var marker='data-chapi-confirmed-ad-v2',styleId='chapi-confirmed-ad-only-v2';
function install(){
 if(document.getElementById(styleId))return;
 var s=document.createElement('style');s.id=styleId;
 s.textContent='iframe['+marker+'],img['+marker+'],ins['+marker+']{display:none!important;}';
 (document.head||document.documentElement).appendChild(s);
}
function scan(){
 install();
 var nodes=document.querySelectorAll('iframe,img,ins');
 for(var i=0;i<nodes.length;i++){
 var e=nodes[i],yes=confirmed(e.tagName,e.id||'',typeof e.className==='string'?e.className:'',e.getAttribute('src')||'');
 if(yes&&!e.hasAttribute(marker))e.setAttribute(marker,'1');
 else if(!yes&&e.hasAttribute(marker))e.removeAttribute(marker);
 }
}
var pending=false;
function queue(){if(!pending){pending=true;requestAnimationFrame(function(){pending=false;scan();});}}
function start(){
 if(document.getElementById(styleId))return;
 scan();
 var observer=new MutationObserver(queue);
 observer.observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['src','id','class']});
 window.addEventListener('pageshow',queue);
}
if(document.documentElement)start();else document.addEventListener('DOMContentLoaded',start);
})();
