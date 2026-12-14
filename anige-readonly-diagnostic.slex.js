// ==UserScript==
// @name:ja チャピ アニゲー限定診断
// @name Anige read-only diagnostic
// @include http://www.anige-sokuhouvip.com/*
// @include https://www.anige-sokuhouvip.com/*
// @include http://anige-sokuhouvip.com/*
// @include https://anige-sokuhouvip.com/*
// @version 1.0.0
// ==/UserScript==
(function(){
'use strict';
if(window.top!==window.self||!/^(www\.)?anige-sokuhouvip\.com$/i.test(location.hostname))return;
function start(){
if(document.getElementById('chapi-anige-diag'))return;
var b=document.createElement('button');b.id='chapi-anige-diag';b.type='button';b.textContent='広告情報取得';b.style.cssText='position:fixed;right:0;top:25%;z-index:2147483647;background:white;color:black;padding:8px;font-size:13px';
function url(v){try{var u=new URL(v,location.href);return u.hostname+u.pathname.slice(0,100);}catch(e){return '';}}
function info(e){var r=e.getBoundingClientRect(),s=getComputedStyle(e),o={tag:e.tagName,id:e.id,cls:String(e.className).slice(0,150),rect:[r.x,r.y,r.width,r.height].map(Math.round),pos:s.position,z:s.zIndex};['src','href','data-src'].forEach(function(k){var v=e.getAttribute(k);if(v)o[k]=url(v);});return o;}
b.onclick=function(){
var out=[],nodes=document.querySelectorAll('img,iframe,canvas,object,video');for(var i=0;i<nodes.length&&out.length<24;i++){var e=nodes[i],r=e.getBoundingClientRect();if(r.width<innerWidth*.35||r.height<60||r.bottom<0||r.top>innerHeight*2)continue;var chain=[];for(var j=0;e&&j<7&&e!==document.body;j++,e=e.parentElement)chain.push(info(e));out.push(chain);}
var t=document.createElement('textarea');t.value=JSON.stringify({host:location.hostname,viewport:[innerWidth,innerHeight],media:out},null,1);t.readOnly=true;t.style.cssText='position:fixed;top:8%;left:3%;width:94%;height:55vh;z-index:2147483647;background:white;color:black;font-size:12px';document.body.appendChild(t);t.focus();t.select();try{document.execCommand('copy');}catch(e){}b.textContent='閉じる';b.onclick=function(){t.remove();b.remove();};
};
document.body.appendChild(b);
}
if(document.body)start();else document.addEventListener('DOMContentLoaded',start);
})();
