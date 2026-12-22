/* Click-to-play videos: nothing downloads or makes sound until the visitor presses play. */
document.querySelectorAll('.vid').forEach(function(box){
  var v=box.querySelector('video'),b=box.querySelector('.vplay');
  b.addEventListener('click',function(){
    document.querySelectorAll('.vid video').forEach(function(o){if(o!==v)o.pause()});
    box.classList.add('on');v.controls=true;v.play().catch(function(){});v.focus({preventScroll:true});
  });
  v.addEventListener('play',function(){document.querySelectorAll('.vid video').forEach(function(o){if(o!==v)o.pause()})});
  v.addEventListener('ended',function(){if(document.fullscreenElement)document.exitFullscreen();v.controls=false;v.load();box.classList.remove('on')});
});
