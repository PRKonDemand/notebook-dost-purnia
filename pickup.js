(function(){
  var input=document.querySelector('input[name="pickupWhen"]');
  if(!input || input.dataset.ndWhen) return; input.dataset.ndWhen='1';
  var DAYS=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  var MONTHS=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  var HOURS=[8,9,10,11,12,13,14,15,16,17,18,19,20];
  function pad(n){ return (n<10?'0':'')+n; }
  function fmtHour(h){ var ap=h<12?'AM':'PM'; var hh=h%12; if(hh===0) hh=12; return hh+':00 '+ap; }
  var now=new Date();
  var selDay=0, selHour=null;
  for(var i=0;i<HOURS.length;i++){ if(HOURS[i]>now.getHours()){ selHour=HOURS[i]; break; } }
  if(selHour===null){ selDay=1; selHour=HOURS[0]; }
  var wrap=document.createElement('div'); wrap.className='nd-when';
  input.parentNode.insertBefore(wrap,input); wrap.appendChild(input);
  input.style.display='none';
  var btn=document.createElement('button'); btn.type='button'; btn.className='nd-when-btn';
  btn.innerHTML='<span class="nd-when-label">Pickup ka time chuno</span><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';
  var panel=document.createElement('div'); panel.className='nd-when-panel';
  wrap.appendChild(btn); wrap.appendChild(panel);
  function dateOf(offset){ var d=new Date(); d.setDate(d.getDate()+offset); return d; }
  function commit(){
    var d=dateOf(selDay);
    input.value=d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())+'T'+pad(selHour)+':00';
    var name=selDay===0?'Aaj':selDay===1?'Kal':DAYS[d.getDay()];
    btn.querySelector('.nd-when-label').textContent=name+', '+d.getDate()+' '+MONTHS[d.getMonth()]+' — '+fmtHour(selHour);
    input.dispatchEvent(new Event('input',{bubbles:true}));
    input.dispatchEvent(new Event('change',{bubbles:true}));
  }
  function render(){
    panel.innerHTML='<h4>Din chuno</h4>';
    var days=document.createElement('div'); days.className='nd-when-days';
    for(var i=0;i<7;i++)(function(i){
      var d=dateOf(i);
      var b=document.createElement('button'); b.type='button';
      b.className='nd-when-day'+(i===selDay?' sel':'');
      b.innerHTML='<small>'+(i===0?'Aaj':i===1?'Kal':DAYS[d.getDay()])+'</small><b>'+d.getDate()+'</b><small>'+MONTHS[d.getMonth()]+'</small>';
      b.addEventListener('click',function(e){ e.stopPropagation(); selDay=i;
        if(i===0 && selHour<=new Date().getHours()){
          var nxt=HOURS.filter(function(h){return h>new Date().getHours();})[0];
          if(nxt) selHour=nxt;
        }
        render(); });
      days.appendChild(b);
    })(i);
    panel.appendChild(days);
    var th=document.createElement('h4'); th.textContent='Time chuno'; th.style.marginTop='10px';
    panel.appendChild(th);
    var times=document.createElement('div'); times.className='nd-when-times';
    HOURS.forEach(function(h){
      var b=document.createElement('button'); b.type='button';
      b.className='nd-when-time'+(h===selHour?' sel':'');
      b.textContent=fmtHour(h);
      if(selDay===0 && h<=new Date().getHours()) b.disabled=true;
      b.addEventListener('click',function(e){ e.stopPropagation(); selHour=h; render(); });
      times.appendChild(b);
    });
    panel.appendChild(times);
    var done=document.createElement('button'); done.type='button'; done.className='nd-when-done';
    done.textContent='Ye time fix karo';
    done.addEventListener('click',function(e){ e.stopPropagation(); commit(); wrap.classList.remove('open'); });
    panel.appendChild(done);
  }
  btn.addEventListener('click',function(e){ e.stopPropagation(); render(); wrap.classList.toggle('open'); });
  document.addEventListener('click',function(e){ if(!wrap.contains(e.target)) wrap.classList.remove('open'); });
})();
