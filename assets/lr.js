/* Lucinda Rae shared page script */
(function(){
  // mobile nav
  var t=document.querySelector('.nav-toggle'),n=document.querySelector('.nav');
  if(t&&n)t.addEventListener('click',function(){n.classList.toggle('open')});
  // reveal on scroll
  var els=document.querySelectorAll('.rv');
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:0,rootMargin:'0px 0px 15% 0px'});
    els.forEach(function(e){io.observe(e)});
  }else els.forEach(function(e){e.classList.add('in')});
  // lightbox for .gallery
  var gals=document.querySelectorAll('.gallery');
  if(gals.length){
    var lb=document.createElement('div');lb.className='lb';
    lb.innerHTML='<button class="x" aria-label="Close">×</button><button class="prev" aria-label="Previous">‹</button><img alt=""><button class="next" aria-label="Next">›</button>';
    document.body.appendChild(lb);
    var img=lb.querySelector('img'),list=[],i=0;
    function show(k){i=(k+list.length)%list.length;img.src=list[i].href;img.alt=list[i].querySelector('img').alt;lb.classList.add('on')}
    gals.forEach(function(g){g.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(ev){ev.preventDefault();list=[].slice.call(g.querySelectorAll('a'));show(list.indexOf(a))})})});
    lb.querySelector('.x').onclick=function(){lb.classList.remove('on')};
    lb.querySelector('.prev').onclick=function(){show(i-1)};
    lb.querySelector('.next').onclick=function(){show(i+1)};
    lb.addEventListener('click',function(e){if(e.target===lb)lb.classList.remove('on')});
    document.addEventListener('keydown',function(e){if(!lb.classList.contains('on'))return;if(e.key==='Escape')lb.classList.remove('on');if(e.key==='ArrowLeft')show(i-1);if(e.key==='ArrowRight')show(i+1)});
  }
})();
