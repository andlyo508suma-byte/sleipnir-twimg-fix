// ==UserScript==
// @name Anige Top Banner Filter
// @name:ja アニゲー速報 上部広告専用
// @author Chapi
// @description:ja 実機確認済みのrn-slot、top_center、bnc_ad広告枠を除去。
// @include http://www.anige-sokuhouvip.com/*
// @include https://www.anige-sokuhouvip.com/*
// @include http://anige-sokuhouvip.com/*
// @include https://anige-sokuhouvip.com/*
// @version 2.2.0
// ==/UserScript==
(function(){
'use strict';
if(window.top!==window.self||! /^(?:www\.)?anige-sokuhouvip\.com$/i.test(location.hostname))return;
var id='chapi-rn-ad-filter-v2';
var css='.rn-slot,#top_center,#top_center2,#top_center3,#top_center4,#top_center5,.top_center4,div[id^="bnc_ad_"],iframe[id^="bnc_ad_"],.ba_inline_res,.ba_inline_res_content {display:none!important;}';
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
window.addEventListener('pageshow',install);
if(document.head)new MutationObserver(function(){if(!document.getElementById(id))install();}).observe(document.head,{childList:true});
})();
