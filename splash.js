(function(){
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var d=document.createElement('div');
  d.id='nd-splash'; d.setAttribute('aria-hidden','true');
  d.innerHTML='<svg viewBox="0 0 640 210" role="img" aria-label="Notebook Dost">'
    +'<defs><linearGradient id="nd-grad" x1="0" y1="0" x2="1" y2="0">'
    +'<stop offset="0" stop-color="#ff8a3d"/><stop offset=".4" stop-color="#ff4d8d"/>'
    +'<stop offset=".72" stop-color="#8b5cf6"/><stop offset="1" stop-color="#38bdf8"/>'
    +'</linearGradient>'
    +'<mask id="nd-mask"><path class="nd-pen" pathLength="100" d="M28 118 C45 60,62 42,74 58 C88 76,72 118,92 112 C108 107,112 82,128 84 C145 86,142 112,158 110 C172 108,176 66,190 58 C202 51,206 76,196 96 C188 112,204 116,220 108 C234 101,238 84,252 86 C268 88,264 112,280 110 C294 108,300 70,314 62 C326 55,332 82,322 100 C314 114,330 116,346 104 C360 94,372 92,384 104 C396 116,412 110,420 96 C428 82,444 80,452 94 C460 108,476 110,488 98 C500 86,514 84,522 98 C530 112,546 110,560 96 C574 82,590 84,604 100"/></mask></defs>'
    +'<g mask="url(#nd-mask)"><text class="nd-glow" x="320" y="122" text-anchor="middle">Notebook Dost</text>'
    +'<text class="nd-word" x="320" y="122" text-anchor="middle">Notebook Dost</text></g>'
    +'<path class="nd-line" pathLength="100" d="M80 162 C 230 184, 430 140, 565 158"/></svg>';
  document.body.appendChild(d);
  var gone=false;
  function hide(){ if(gone) return; gone=true; d.classList.add('nd-done');
    setTimeout(function(){ d.remove(); },650); }
  d.addEventListener('click',hide);
  setTimeout(hide,3200);
})();
