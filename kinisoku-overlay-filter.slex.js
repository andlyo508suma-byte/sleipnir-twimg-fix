// ==UserScript==
// @name Chapi Kinisoku Overlay Filter
// @name:ja チャピ キニ速専用広告除去
// @description:ja 確認済みの広告構造だけを非表示。リンク・通信・基本APIの変更なし。
// @include http://blog.livedoor.jp/kinisoku/*
// @include https://blog.livedoor.jp/kinisoku/*
// @version 1.0.0
// ==/UserScript==
(function(){
'use strict';
if(window.top!==window.self||location.hostname!=='blog.livedoor.jp'||!/^\/kinisoku\//.test(location.pathname))return;
function signature(frame,span,outer,style){
 if(!frame||!span||!outer||!style)return false;
 if(frame.hasAttribute('src')&&frame.getAttribute('src')!==''&&frame.getAttribute('src')!=='about:blank')return false;
 var id=span.id||'',cls=span.getAttribute('class')||'';
 if(!/^[a-z0-9]{14,}$/i.test(id))return false;
 if(!cls.split(/\s+/).some(function(c){return /^[a-z0-9]{14,}$/i.test(c)&&c.slice(0,9)===id.slice(0,9)&&c!==id;}))return false;
 if(!/^img_[a-z0-9]{25,}$/i.test(outer.id||''))return false;
 if(style.position!=='fixed'||Number(style.zIndex)<2147483640)return false;
 if(outer.querySelector('article,main,form,input,textarea,video'))return false;
 return true;
}
var pending=false;
function hide(e){
 if(e.style.getPropertyValue('display')!=='none'||e.style.getPropertyPriority('display')!=='important')e.style.setProperty('display','none','important');
}
function scan(){
 pending=false;
 var frames=document.querySelectorAll('iframe');
 for(var i=0;i<frames.length;i++){
 var f=frames[i],n=f.parentElement,span=null;
 for(var j=0;n&&j<8;j++,n=n.parentElement){
 if(n.tagName==='SPAN'&&n.id&&!span)span=n;
 if(span&&signature(f,span,n,getComputedStyle(n))){hide(f);hide(n);break;}
 }
 }
}
function queue(){if(!pending){pending=true;requestAnimationFrame(scan);}}
function start(){
 scan();
 var observer=new MutationObserver(queue);
 observer.observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['id','class','style','src']});
 window.addEventListener('pageshow',queue);
 window.addEventListener('resize',queue);
}
if(document.documentElement)start();else document.addEventListener('DOMContentLoaded',start);
})();
