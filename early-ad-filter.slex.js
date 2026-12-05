// ==UserScript==
// @name Chapi Early Ad Filter
// @name:ja チャピ 広告先行フィルター
// @author Chapi
// @description:ja 広告専用枠を起動直後に非表示。記事画像を保護。外部通信なし。
// @include https://*/*
// @include http://*/*
// @version 1.0.0
// ==/UserScript==
(function(){
'use strict';
if(window.top!==window.self)return;
var id='chapi-early-ad-filter-v1';
var anige=/(^|\.)anige-sokuhouvip\.com$/i.test(location.hostname);
var hosts=['re-n-ai.com','media.re-n-ai.com','googleads.g.doubleclick.net','tpc.googlesyndication.com','pagead2.googlesyndication.com','ad.doubleclick.net'];
var css=['ins.adsbygoogle','iframe[id^="google_ads_iframe_"]','iframe[id^="aswift_"]'];
if(anige)css.push('.rn-slot');
hosts.forEach(function(h){
 ['iframe[src]','img[src]','img[data-src]'].forEach(function(t){
 var a=t.slice(t.indexOf('[')+1,-1),tag=t.slice(0,t.indexOf('['));
 ['https://','http://','//'].forEach(function(p){css.push(tag+'['+a+'^="'+p+h+'/"]');});
 });
});
var rule=css.join(',\n')+'{display:none!important;}';
function install(){
 if(!document.documentElement)return false;
 if(!document.getElementById(id)){
 var s=document.createElement('style');s.id=id;s.textContent=rule;
 (document.head||document.documentElement).appendChild(s);
 }
 return true;
}
if(!install()){var wait=new MutationObserver(function(){if(install())wait.disconnect();});wait.observe(document,{childList:true,subtree:true});}
document.addEventListener('DOMContentLoaded',install);
window.addEventListener('pageshow',install);
// Only reinsert the stylesheet if the page removes it; no whole-page polling.
if(document.documentElement){var root=document.head||document.documentElement;
 var guard=new MutationObserver(function(){if(!document.getElementById(id))install();});
 guard.observe(root,{childList:true});
}
})();
