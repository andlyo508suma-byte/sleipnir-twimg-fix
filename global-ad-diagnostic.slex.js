// ==UserScript==
// @name Chapi Global Ad Diagnostic
// @name:ja チャピ 全サイト広告診断
// @author Chapi
// @description:ja ボタンを押した時だけ広告候補を読み取り。ページのタップ・リンクには干渉しない。
// @include https://*/*
// @include http://*/*
// @version 2.0.0
// ==/UserScript==
(function(){
'use strict';
if(window.top!==window.self)return;
var panel, result;
var id='chapi-global-diagnostic-v2';
var adPattern=/(?:^|[\s_-])(?:ad|ads|advertisement|banner|overlay|anchor|sticky|affiliate|rn-slot)(?:$|[\s_-])|googlesyndication|doubleclick|re-n-ai\.com|google_ads|adstir|admax|imobile|adservice/i;
function safeUrl(v){try{var u=new URL(v,location.href);return /^https?:$/.test(u.protocol)?u.hostname+u.pathname.slice(0,140):u.protocol;}catch(e){return '';}}
function info(e){var r=e.getBoundingClientRect(),s=getComputedStyle(e),o={tag:e.tagName,id:(e.id||'').slice(0,100),cls:(typeof e.className==='string'?e.className:'').slice(0,120),rect:[r.left,r.top,r.width,r.height].map(Math.round),position:s.position,z:s.zIndex};
['src','href','data-src','data'].forEach(function(k){var v=e.getAttribute(k);if(v)o[k]=safeUrl(v);});if(e.currentSrc)o.currentSrc=safeUrl(e.currentSrc);if(e.hasAttribute('data-ad-slot'))o.adSlot=true;return o;}
function chain(e){var out=[];for(var i=0;e&&i<6&&e!==document.body&&e!==document.documentElement;i++,e=e.parentElement)out.push(info(e));return out;}
function collect(){
var w=document.documentElement.clientWidth||innerWidth,h=innerHeight, hits=[], bottom=[], seen=[];
function eligible(e){return e&&e!==document.body&&e!==document.documentElement&&!panel.contains(e)&&!(result&&result.contains(e));}
function add(e,reason){if(!eligible(e)||seen.indexOf(e)>=0)return;seen.push(e);hits.push({reason:reason,layers:chain(e)});}
var samples=[.15,.5,.85], ys=[.72,.84,.92,.97,.99];
ys.forEach(function(y){samples.forEach(function(x){var px=Math.min(w-1,Math.max(0,Math.floor(w*x))),py=Math.min(h-1,Math.max(0,Math.floor(h*y)));var e=document.elementFromPoint(px,py);if(eligible(e)&&bottom.length<15)bottom.push({point:[px,py],layers:chain(e)});});});
var nodes=document.querySelectorAll('iframe,img,ins,object,embed,canvas,[data-ad-slot],[id],[class]');
for(var i=0;i<nodes.length&&hits.length<24;i++){var e=nodes[i];if(!eligible(e))continue;var r=e.getBoundingClientRect();if(r.width<20||r.height<15||r.bottom<=0||r.top>=h||r.right<=0||r.left>=w)continue;var s=getComputedStyle(e);if(s.display==='none'||s.visibility==='hidden')continue;var attrs=[e.id,typeof e.className==='string'?e.className:'',e.getAttribute('src'),e.getAttribute('data-src'),e.getAttribute('href')].join(' ');
if(adPattern.test(attrs)||e.hasAttribute('data-ad-slot'))add(e,'ad-signature');
else if(e.tagName==='IFRAME')add(e,'visible-iframe');
else if((s.position==='fixed'||s.position==='sticky')&&r.bottom>=h*.65&&r.width>=w*.35)add(e,'bottom-overlay');
}
return {version:'2.0.0',host:location.hostname,path:location.pathname,viewport:[w,h],dpr:devicePixelRatio,candidates:hits,bottom:bottom};
}
function button(t,fn){var b=document.createElement('button');b.type='button';b.textContent=t;b.style.cssText='background:#fff!important;color:#222!important;font:13px sans-serif!important;border:1px solid #777!important;padding:5px!important;margin:2px!important;';b.onclick=fn;return b;}
function close(){if(result&&result.parentNode)result.parentNode.removeChild(result);result=null;}
function show(data){close();result=document.createElement('div');result.style.cssText='position:fixed!important;right:3%!important;top:8%!important;width:94%!important;max-height:78vh!important;z-index:2147483647!important;background:#fff!important;color:#222!important;border:1px solid #777!important;padding:6px!important;box-sizing:border-box!important;';var t=document.createElement('textarea');t.readOnly=true;t.value=JSON.stringify(data,null,1);t.style.cssText='width:100%!important;height:55vh!important;box-sizing:border-box!important;background:white!important;color:black!important;font:12px monospace!important;';result.appendChild(t);var copy=button('コピー',function(){t.focus();t.select();t.setSelectionRange(0,t.value.length);try{copy.textContent=document.execCommand('copy')?'コピー済':'長押しでコピー';}catch(e){copy.textContent='長押しでコピー';}});result.appendChild(copy);result.appendChild(button('閉じる',close));document.body.appendChild(result);}
function start(){if(!document.body||document.getElementById(id))return;panel=document.createElement('div');panel.id=id;panel.style.cssText='position:fixed!important;right:0!important;top:30%!important;z-index:2147483647!important;background:transparent!important;';panel.appendChild(button('広告診断 v2',function(){try{show(collect());}catch(e){show({error:String(e)});}}));panel.appendChild(button('×',function(){close();if(panel.parentNode)panel.parentNode.removeChild(panel);}));document.body.appendChild(panel);}
if(document.body)start();else document.addEventListener('DOMContentLoaded',start);
})();
