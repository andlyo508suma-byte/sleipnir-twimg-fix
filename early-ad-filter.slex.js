// ==UserScript==
// @name Chapi Early Ad Filter
// @name:ja チャピ 広告先行フィルター
// @author Chapi
// @description:ja 広告専用枠を起動直後に非表示。記事画像を保護。外部通信なし。
// @include https://*/*
// @include http://*/*
// @version 1.3.0
// ==/UserScript==
(function(){
'use strict';
if(window.top!==window.self)return;
var id='chapi-early-ad-filter-v1';
var anige=/(^|\.)anige-sokuhouvip\.com$/i.test(location.hostname);
var hosts=['re-n-ai.com','media.re-n-ai.com','googleads.g.doubleclick.net','tpc.googlesyndication.com','pagead2.googlesyndication.com','ad.doubleclick.net'];
var css=['ins.adsbygoogle','iframe[id^="google_ads_iframe_"]','iframe[id^="aswift_"]'];
if(anige)css.push('.rn-slot');
if(location.hostname==='blog.livedoor.jp' && /^\/kinisoku\//.test(location.pathname)){
 css.push('div[id="img_dggnaog7a6a6g75awygsgaagg7gwawac2ygaa9agg72da9gw"]');
 css.push('div[id^="img_dggnaog"] span[id^="fykffqwzlc"] iframe');
 css.push('span[id^="fykffqwzlc"][class^="fykffqwzlc"] > div > iframe');
 // Structural rule only for the observed ad family, not arbitrary fixed elements.
 css.push('div[id^="img_dggnaog"]:has(span[id^="fykffqwzlc"] iframe)');
}
hosts.forEach(function(h){
 ['iframe[src]','img[src]','img[data-src]'].forEach(function(t){
 var a=t.slice(t.indexOf('[')+1,-1),tag=t.slice(0,t.indexOf('['));
 ['https://','http://','//'].forEach(function(p){css.push(tag+'['+a+'^="'+p+h+'/"]');});
 });
});
var rule=css.map(function(s){return s+'{display:none!important;}';}).join('\n');

function kinisokuOverlay(e,w,h,r,s){
 return /^img_[a-z0-9]{25,}$/i.test(e.id||'') &&
 s.position==='fixed' && Number(s.zIndex)>=2147483640 &&
 r.width>=w*.25 && r.height>=30 && r.height<=h*.85 &&
 Math.abs(r.bottom-h)<=Math.max(24,h*.08) &&
 !!e.querySelector('span[id] iframe') &&
 !e.querySelector('form,input,textarea,article,main,video');
}
function installKinisoku(){
 if(location.hostname!=='blog.livedoor.jp'||!/^\/kinisoku\//.test(location.pathname))return;
 var marker='data-chapi-kini-overlay';
 var sheet=document.createElement('style');
 sheet.textContent='div['+marker+']{display:none!important;}';
 (document.head||document.documentElement).appendChild(sheet);
 function scan(){
 var w=window.visualViewport?window.visualViewport.width:innerWidth;
 var h=window.visualViewport?window.visualViewport.height:innerHeight;
 var nodes=document.querySelectorAll('div[id^="img_"]');
 for(var i=0;i<nodes.length;i++){
 var e=nodes[i];
 if(e.hasAttribute(marker))continue;
 if(kinisokuOverlay(e,w,h,e.getBoundingClientRect(),getComputedStyle(e)))e.setAttribute(marker,'1');
 }
 }
 scan();
 var pending=false;
 function queue(){if(!pending){pending=true;requestAnimationFrame(function(){pending=false;scan();});}}
 var observer=new MutationObserver(queue);
 observer.observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['id','style','class']});
 window.addEventListener('resize',queue);
 window.addEventListener('scroll',queue,{passive:true});
 window.addEventListener('pageshow',queue);
 window.addEventListener('load',queue);
 setTimeout(scan,500);setTimeout(scan,1500);setTimeout(scan,3500);
}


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
if(document.documentElement)installKinisoku();else document.addEventListener('DOMContentLoaded',installKinisoku);
// Only reinsert the stylesheet if the page removes it; no whole-page polling.
if(document.documentElement){var root=document.head||document.documentElement;
 var guard=new MutationObserver(function(){if(!document.getElementById(id))install();});
 guard.observe(root,{childList:true});
}
})();
