// ==UserScript==
// @name Anige Top Banner Filter
// @name:ja アニゲー速報 上部広告専用
// @author Chapi
// @description:ja 診断で確認したrn-slot広告枠のみ除去。位置による記憶は廃止。
// @include http://www.anige-sokuhouvip.com/*
// @include https://www.anige-sokuhouvip.com/*
// @include http://anige-sokuhouvip.com/*
// @include https://anige-sokuhouvip.com/*
// @version 2.0.0
// ==/UserScript==
(function(){
'use strict';
if(window.top!==window.self)return;
var id='chapi-rn-ad-filter-v2';
var css='.rn-slot {display:none!important;}';
function install(){
 if(!document.documentElement)return;
 if(!document.getElementById(id)){
 var s=document.createElement('style');s.id=id;s.textContent=css;
 (document.head||document.documentElement).appendChild(s);
 }
}
install();
document.addEventListener('DOMContentLoaded',install);
window.addEventListener('load',install);
})();
