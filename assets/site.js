/* Phone menu on inner pages, and a language switch that keeps the visitor's place on the page. */
(function(){
var b=document.getElementById('menuBtn'),l=document.querySelector('.top .links');
if(b&&l){
  b.addEventListener('click',function(){b.setAttribute('aria-expanded',l.classList.toggle('open'))});
  l.addEventListener('click',function(e){if(e.target.closest('a')){l.classList.remove('open');b.setAttribute('aria-expanded',false)}});
}
/* Both languages have the same sections in the same order, so "section 3, 40% down" is the same place in each. */
var parts=[].slice.call(document.querySelectorAll('main>section,body>footer')),LINE=90;
document.querySelectorAll('.lang a').forEach(function(a){a.addEventListener('click',function(){
  var at=0;parts.forEach(function(s,i){if(s.getBoundingClientRect().top<=LINE)at=i});
  var url=a.getAttribute('href').split('#')[0];
  if(window.scrollY>40){var r=parts[at].getBoundingClientRect();url+='#at-'+at+'-'+Math.max(0,Math.round((LINE-r.top)/r.height*1000))}
  a.setAttribute('href',url);
})});
var m=/^#at-(\d+)-(\d+)$/.exec(location.hash);
if(m&&parts[m[1]]){
  history.replaceState(null,'',location.pathname+location.search);
  var go=function(){var r=parts[m[1]].getBoundingClientRect(),y=Math.round(r.top+window.scrollY+r.height*m[2]/1000-LINE);
    if(window.__lenis)window.__lenis.scrollTo(y,{immediate:true,force:true});else window.scrollTo(0,y)};
  go();window.addEventListener('load',function(){go();setTimeout(go,60)});
}
})();
