(function(){var v=document.querySelector('video[data-watch]');if(!v)return;
function seek(s){try{v.currentTime=s}catch(e){}}
var t=parseInt(new URLSearchParams(location.search).get('t'),10);
if(t>0){if(v.readyState>=1)seek(t);else v.addEventListener('loadedmetadata',function(){seek(t)},{once:true});v.load&&v.readyState<1&&v.load();}
document.querySelectorAll('a[data-seek]').forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();var s=parseInt(a.getAttribute('data-seek'),10);if(v.readyState>=1)seek(s);else v.addEventListener('loadedmetadata',function(){seek(s)},{once:true});v.focus();try{history.replaceState(null,'','?t='+s)}catch(e){}});});})();
