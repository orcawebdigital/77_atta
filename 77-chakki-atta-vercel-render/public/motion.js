/* 77 Chakki Atta motion layer. Vanilla JS, IntersectionObserver + rAF. Safe to fail: content never depends on it. */
(function(){
  var RM=matchMedia('(prefers-reduced-motion:reduce)'),DESK=matchMedia('(min-width:900px) and (pointer:fine)');
  var $=function(s,r){return(r||document).querySelector(s)},$$=function(s,r){return[].slice.call((r||document).querySelectorAll(s))};
  var io=null,ticking=false,story=null,pks=[],home=false;

  function setReady(){document.body.classList.add('ready')}
  setTimeout(setReady,1000);

  /* One rAF-throttled scroll handler: header, story, parallax */
  function frame(){
    ticking=false;var y=scrollY;
    var h=$('header');if(h)h.classList.toggle('solid',y>60||!home);
    if(story){var s=story.sec.getBoundingClientRect(),vh=innerHeight;
      var p=Math.min(1,Math.max(0,(vh*.85-s.top)/(s.height+vh*.35)));
      var n=story.w.length,lit=Math.round(p*(n+2));
      for(var i=0;i<n;i++){var on=i<lit;if(story.w[i]._on!==on){story.w[i]._on=on;story.w[i].classList.toggle('on',on)}}}
    if(pks.length&&y<innerHeight*1.3){for(var j=0;j<pks.length;j++)pks[j].el.style.transform='translate3d(0,'+(y*pks[j].k).toFixed(1)+'px,0)'}
  }
  function req(){if(!ticking){ticking=true;requestAnimationFrame(frame)}}
  addEventListener('scroll',req,{passive:true});addEventListener('resize',req);

  function countUp(el){
    var t=el.dataset.n,end=parseFloat(t),dec=(t.split('.')[1]||'').length,dur=1500,t0=null;
    function step(ts){if(t0===null)t0=ts;var p=Math.min(1,(ts-t0)/dur),e=1-Math.pow(1-p,3);el.textContent=(end*e).toFixed(dec);if(p<1)requestAnimationFrame(step);else el.textContent=t}
    requestAnimationFrame(step)
  }
  function reveal(el){
    el.classList.add('in');
    if(el.matches('[data-count]'))$$('[data-n]',el).forEach(countUp)
  }

  function page(path){
    home=path==='/';
    document.body.classList.toggle('home',home);
    setReady();
    menu(false);
    /* active nav link */
    $$('#nv a').forEach(function(a){var h=a.getAttribute('href');a.classList.toggle('on',h!=='#'&&(h===path||(h.length>1&&path.indexOf(h)===0)))});
    if(io){io.disconnect();io=null}
    story=null;pks=[];
    var reduce=RM.matches;
    if(!reduce){
      $$('[data-n]').forEach(function(el){el.textContent=el.dataset.n.indexOf('.')>-1?'0.0':'0'});
    }
    /* story words */
    var sp=$('[data-story]');
    if(sp){var words=sp.textContent.trim().split(/\s+/);sp.setAttribute('aria-label',words.join(' '));
      sp.innerHTML=words.map(function(w){return'<span class="w" aria-hidden="true">'+w.replace(/[&<>]/g,'')+'</span>'}).join(' ');
      story={sec:sp.closest('section'),w:$$('.w',sp)};
      if(reduce)story.w.forEach(function(w){w.classList.add('on')})}
    /* parallax: desktop only */
    if(!reduce&&DESK.matches)pks=$$('.hi .pk').map(function(el,i){return{el:el,k:i?-.06:-.12}});
    /* reveal on scroll */
    var els=$$('[data-rv],.prow,[data-count]');
    if(reduce||!('IntersectionObserver' in window)){els.forEach(function(e){e.classList.add('in')});$$('[data-n]').forEach(function(e){e.textContent=e.dataset.n})}
    else{io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){reveal(e.target);io.unobserve(e.target)}})},{threshold:.18,rootMargin:'0px 0px -6% 0px'});els.forEach(function(e){io.observe(e)})}
    req();
  }

  function menu(open){
    var nv=$('#nv'),b=$('#mb');if(!nv||!b)return;
    if(open){var r=b.getBoundingClientRect();nv.style.setProperty('--ox',(r.left+r.width/2)+'px');nv.style.setProperty('--oy',(r.top+r.height/2)+'px')}
    nv.classList.toggle('open',!!open);b.setAttribute('aria-expanded',!!open);b.textContent=open?'Close':'Menu';
    document.body.classList.toggle('menu',!!open);
  }
  addEventListener('keydown',function(e){if(e.key==='Escape'&&$('#nv.open')){menu(false);var b=$('#mb');b&&b.focus()}});
  addEventListener('resize',function(){if(innerWidth>800)menu(false)});

  window.MOTION={page:page,menu:menu};
  document.addEventListener('DOMContentLoaded',req);
})();
