(function(){
  var TARGETS=['#schoolSelect','#workType','select[name="copySize"]','#distance'];
  function build(sel){
    if(!sel || sel.dataset.ndPick) return; sel.dataset.ndPick='1';
    var wrap=document.createElement('div'); wrap.className='nd-pick';
    sel.parentNode.insertBefore(wrap,sel); wrap.appendChild(sel);
    sel.style.display='none'; sel.removeAttribute('required');
    var btn=document.createElement('button'); btn.type='button'; btn.className='nd-pick-btn';
    btn.innerHTML='<span class="nd-pick-label"></span><svg class="nd-chev" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="m6 9 6 6 6-6"/></svg>';
    var panel=document.createElement('div'); panel.className='nd-pick-panel';
    wrap.appendChild(btn); wrap.appendChild(panel);
    function label(){ var o=sel.options[sel.selectedIndex];
      btn.querySelector('.nd-pick-label').textContent=o?o.textContent.trim():'Chuno'; }
    function render(filter){
      panel.innerHTML='';
      var opts=[].slice.call(sel.querySelectorAll('option'));
      if(opts.length>10){
        var s=document.createElement('input'); s.className='nd-pick-search';
        s.placeholder='School search karo...'; s.value=filter||'';
        s.addEventListener('input',function(){ render(s.value); var n=panel.querySelector('.nd-pick-search'); n.focus(); n.setSelectionRange(n.value.length,n.value.length); });
        s.addEventListener('click',function(e){e.stopPropagation();});
        panel.appendChild(s);
      }
      var lastGroup=null;
      opts.forEach(function(o){
        if(filter && o.textContent.toLowerCase().indexOf(filter.toLowerCase())<0) return;
        var g=o.parentNode && o.parentNode.tagName==='OPTGROUP' ? o.parentNode.label : null;
        if(g && g!==lastGroup){ lastGroup=g;
          var gh=document.createElement('div'); gh.className='nd-pick-group'; gh.textContent=g; panel.appendChild(gh); }
        var b=document.createElement('button'); b.type='button';
        b.className='nd-pick-opt'+(o.value===sel.value?' sel':'');
        b.innerHTML='<span></span><span class="nd-tick">✓</span>';
        b.firstChild.textContent=o.textContent.trim();
        b.addEventListener('click',function(){
          sel.value=o.value; label(); wrap.classList.remove('open');
          sel.dispatchEvent(new Event('input',{bubbles:true}));
          sel.dispatchEvent(new Event('change',{bubbles:true}));
        });
        panel.appendChild(b);
      });
    }
    btn.addEventListener('click',function(e){
      e.stopPropagation();
      document.querySelectorAll('.nd-pick.open').forEach(function(w){ if(w!==wrap) w.classList.remove('open'); });
      render(''); wrap.classList.toggle('open');
    });
    document.addEventListener('click',function(e){ if(!wrap.contains(e.target)) wrap.classList.remove('open'); });
    sel.addEventListener('change',label);
    label();
  }
  function init(){ TARGETS.forEach(function(t){ build(document.querySelector(t)); }); }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init); else init();
})();
