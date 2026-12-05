// ==UserScript==
// @name Anige Ad Diagnostic
// @name:ja アニゲー広告診断
// @author Chapi
// @description:ja 広告枠の構造を調べるだけ。削除・外部送信なし。
// @include http://www.anige-sokuhouvip.com/*
// @include https://www.anige-sokuhouvip.com/*
// @include http://anige-sokuhouvip.com/*
// @include https://anige-sokuhouvip.com/*
// @version 1.0.0
// ==/UserScript==
(function(){
'use strict';
if(window.top!==window.self)return;
var panel,glass,output,records=[];
function btn(t,f){var b=document.createElement('button');b.type='button';b.textContent=t;b.style.cssText='font:14px sans-serif!important;padding:8px!important;background:white!important;color:black!important;border:1px solid #555!important;margin:2px!important';b.onclick=function(e){e.preventDefault();e.stopPropagation();f();};return b;}
function hostPath(v){try{var u=new URL(v,location.href);return u.hostname+u.pathname.slice(0,180);}catch(e){return '';}}
function desc(e){var r=e.getBoundingClientRect(),s=getComputedStyle(e),a={tag:e.tagName,id:e.id||'',cls:typeof e.className==='string'?e.className.slice(0,160):'',rect:[r.left,r.top,r.width,r.height].map(Math.round),position:s.position};['src','href','data-src','data','srcset'].forEach(function(k){var v=e.getAttribute(k);if(v)a[k]=hostPath(v);});if(e.getAttribute('data-ad-slot'))a.adSlot=e.getAttribute('data-ad-slot');if(s.backgroundImage!=='none'){var m=s.backgroundImage.match(/url\(["']?([^"')]+)/);if(m)a.background=hostPath(m[1]);}return a;}
function inspect(x,y){var stack=document.elementsFromPoint?document.elementsFromPoint(x,y):[document.elementFromPoint(x,y)],out=[];stack.slice(0,5).forEach(function(e){var chain=[];for(var i=0;e&&i<6;i++,e=e.parentElement){chain.push(desc(e));if(e===document.body)break;}out.push(chain);});return out;}
function closeGlass(){if(glass&&glass.parentNode)glass.parentNode.removeChild(glass);glass=null;}
function pick(){closeGlass();glass=document.createElement('div');glass.style.cssText='position:fixed!important;top:0!important;left:0!important;right:0!important;bottom:0!important;z-index:2147483646!important;background:transparent!important;touch-action:none!important';document.body.appendChild(glass);panel.firstChild.textContent='広告の中央をタップ';glass.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();var x=e.clientX,y=e.clientY;closeGlass();try{records.push({point:[x,y],layers:inspect(x,y)});panel.firstChild.textContent='取得 '+records.length+'件';}catch(err){panel.firstChild.textContent='診断エラー '+String(err);}},true);}
function report(){closeGlass();if(output&&output.parentNode)output.parentNode.removeChild(output);output=document.createElement('div');output.style.cssText='position:fixed!important;top:5%!important;left:3%!important;width:94%!important;z-index:2147483647!important;background:white!important;color:black!important;padding:5px!important;box-sizing:border-box!important';var t=document.createElement('textarea');t.style.cssText='width:100%!important;height:65vh!important;font:12px monospace!important;color:black!important;background:white!important';t.value=JSON.stringify({host:location.hostname,path:location.pathname,viewport:[innerWidth,innerHeight],points:records},null,1);t.readOnly=true;output.appendChild(t);output.appendChild(btn('全選択',function(){t.focus();t.select();t.setSelectionRange(0,t.value.length);}));output.appendChild(btn('閉じる',function(){output.parentNode.removeChild(output);output=null;}));document.body.appendChild(output);}
function start(){if(panel||!document.body)return;panel=document.createElement('div');panel.style.cssText='position:fixed!important;right:0!important;top:30%!important;z-index:2147483647!important;background:#333!important;color:white!important;font:13px sans-serif!important;padding:3px!important';var label=document.createElement('div');label.textContent='広告診断 v1.0';panel.appendChild(label);panel.appendChild(btn('広告を指定',pick));panel.appendChild(btn('結果',report));panel.appendChild(btn('取消',function(){closeGlass();}));document.body.appendChild(panel);}
if(document.body)start();else document.addEventListener('DOMContentLoaded',start);
})();
