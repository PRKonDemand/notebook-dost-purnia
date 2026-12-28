(function(){
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var d=document.createElement('div');
  d.id='nd-splash'; d.setAttribute('aria-hidden','true');
  d.innerHTML='<svg viewBox="0 0 560 180" role="img" aria-label="Notebook Dost">'
    +'<defs><linearGradient id="nd-grad" x1="0" y1="0" x2="1" y2="0">'
    +'<stop offset="0" stop-color="#ff8a3d"/><stop offset=".45" stop-color="#ff4d8d"/>'
    +'<stop offset=".75" stop-color="#8b5cf6"/><stop offset="1" stop-color="#38bdf8"/>'
    +'</linearGradient></defs>'
    +'<text class="nd-word" x="280" y="95" text-anchor="middle">Notebook Dost</text>'
    +'<path class="nd-line" d="M70 135 C 200 155, 380 118, 495 132"/></svg>';
  document.body.appendChild(d);
  var gone=false;
  function hide(){ if(gone) return; gone=true; d.classList.add('nd-done');
    setTimeout(function(){ d.remove(); },650); }
  d.addEventListener('click',hide);
  setTimeout(hide,2600);
})();
