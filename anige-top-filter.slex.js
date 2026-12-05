// ==UserScript==
// @name Anige Top Banner Filter
// @name:ja アニゲー速報 上部広告専用
// @author Chapi
// @description:ja 上部広告の選択除去。既存の広告補正とは独立。
// @include http://www.anige-sokuhouvip.com/*
// @include https://www.anige-sokuhouvip.com/*
// @include http://anige-sokuhouvip.com/*
// @include https://anige-sokuhouvip.com/*
// @version 1.0.0
// ==/UserScript==
(function(){
'use strict';
var panel, armed=false, list=[], key='chapi-anige-top-select-v1', rules=[];
if(window.top!==window.self)return;
try{rules=JSON.parse(localStorage.getItem(key)||'[]');if(!Array.isArray(rules))rules=[];}catch(e){}
function selector(e){
 var parts=[];
 while(e&&e.nodeType===1&&e!==document.body&&parts.length<7){
 if(e.id&&/^[a-zA-Z][\w-]*$/.test(e.id)&&document.querySelectorAll('#'+e.id).length===1){parts.unshift('#'+e.id);break;}
 var s=e.tagName.toLowerCase(), p=e.parentElement, i=1, n=e;
 while((n=n.previousElementSibling)){if(n.tagName===e.tagName)i++;}
 parts.unshift(s+':nth-of-type('+i+')');e=p;
 }
 return parts.join(' > ');
}
function apply(){rules.forEach(function(s){try{var e=document.querySelector(s);if(e&&!e.matches('html,body,main,article,header,nav,footer')&&!e.querySelector('article,main,form,h1,h2'))e.style.setProperty('display','none','important');}catch(err){}});}
function start(){
 if(panel||!document.body)return;
 panel=document.createElement('button');panel.textContent='上部広告を選択';panel.style.cssText='position:fixed!important;top:22%!important;right:0!important;z-index:2147483647!important;background:#fff!important;color:#111!important;border:2px solid #444!important;padding:6px!important;font-size:13px!important;';
 document.body.appendChild(panel);
 panel.addEventListener('click',function(ev){ev.stopPropagation();if(armed){armed=false;clear();panel.textContent='上部広告を選択';return;}choose();});
 apply();setInterval(apply,1500);
}
function clear(){list.forEach(function(x){x.remove();});list=[];}
function choose(){
 clear();armed=true;panel.textContent='選択を中止';
 var w=document.documentElement.clientWidth||innerWidth,h=innerHeight;
 var candidates=document.querySelectorAll('img,iframe,object,embed,canvas,video,div,a,ins');
 var found=[];
 for(var i=0;i<candidates.length;i++){
 var e=candidates[i],r=e.getBoundingClientRect();
 if(r.width<w*.60||r.height<w*.32||r.bottom<0||r.top>h||r.height>h*1.4||e.querySelector('article,main,form,h1,h2')||e.closest('nav,form,dialog')||e===panel)continue;
 if(/^(DIV|A|INS)$/.test(e.tagName)&&!e.querySelector('img,iframe,object,embed,canvas,video')&&getComputedStyle(e).backgroundImage==='none')continue;
 found.push({e:e,r:r});
 }
 found=found.filter(function(c){return !found.some(function(d){return d!==c&&c.e.contains(d.e)&&Math.abs(c.r.height-d.r.height)<30&&Math.abs(c.r.width-d.r.width)<30;});});
 found.slice(0,20).forEach(function(c){
 var b=document.createElement('button');b.textContent='この枠を消す';b.style.cssText='position:fixed!important;z-index:2147483646!important;background:#fff!important;color:#111!important;border:2px solid #c22!important;padding:8px!important;font-size:14px!important;left:'+Math.max(0,c.r.left+8)+'px!important;top:'+Math.max(0,c.r.top+Math.min(c.r.height/2,80))+'px!important;';
 b.addEventListener('click',function(ev){ev.preventDefault();ev.stopPropagation();var s=selector(c.e);if(!s)return;rules.push(s);try{localStorage.setItem(key,JSON.stringify(rules));}catch(err){}c.e.style.setProperty('display','none','important');clear();armed=false;panel.textContent='上部広告を選択';});document.body.appendChild(b);list.push(b);
 });
 if(!list.length){armed=false;panel.textContent='候補なし・再試行';}
}
if(document.body)start();else document.addEventListener('DOMContentLoaded',start);
})();
