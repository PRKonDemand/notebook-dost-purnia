(function(){
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var d=document.createElement('div');
  d.id='nd-splash'; d.setAttribute('aria-hidden','true');
  d.innerHTML='<svg viewBox="0 0 690 215" role="img" aria-label="Notebook Dost">'
    +'<defs><linearGradient id="nd-grad" x1="0" y1="0" x2="1" y2="0">'
    +'<stop offset="0" stop-color="#ff8a3d"/><stop offset=".4" stop-color="#ff4d8d"/>'
    +'<stop offset=".72" stop-color="#8b5cf6"/><stop offset="1" stop-color="#38bdf8"/>'
    +'</linearGradient></defs>'
    +'<path class="nd-stroke" pathLength="100" style="animation-duration:0.19s;animation-delay:0.07s" d="M40 142 C44 108 50 76 60 54 C68 78 82 116 92 142 C97 114 103 84 112 62"/><path class="nd-stroke" pathLength="100" style="animation-duration:0.15s;animation-delay:0.24s" d="M120 112 C122 94 140 88 145 102 C150 118 134 134 125 125 C117 117 127 102 143 103 C153 104 159 112 166 120"/><path class="nd-stroke" pathLength="100" style="animation-duration:0.14s;animation-delay:0.38s" d="M182 60 C177 90 174 118 180 137 C184 148 198 144 205 133"/><path class="nd-stroke" pathLength="100" style="animation-duration:0.07s;animation-delay:0.51s" d="M164 97 C178 91 194 91 207 95"/><path class="nd-stroke" pathLength="100" style="animation-duration:0.14s;animation-delay:0.57s" d="M216 114 C228 97 243 97 241 109 C239 121 222 125 218 135 C216 146 233 148 246 137"/><path class="nd-stroke" pathLength="100" style="animation-duration:0.16s;animation-delay:0.70s" d="M260 56 C253 87 249 116 251 142 C255 119 269 103 282 107 C296 111 294 134 279 142 C266 148 253 141 251 132"/><path class="nd-stroke" pathLength="100" style="animation-duration:0.15s;animation-delay:0.85s" d="M302 112 C304 94 322 88 327 102 C332 118 316 134 307 125 C299 117 309 102 325 103 C335 104 341 112 348 120"/><path class="nd-stroke" pathLength="100" style="animation-duration:0.15s;animation-delay:0.99s" d="M354 112 C356 94 374 88 379 102 C384 118 368 134 359 125 C351 117 361 102 377 103 C387 104 393 112 400 120"/><path class="nd-stroke" pathLength="100" style="animation-duration:0.15s;animation-delay:1.13s" d="M414 56 C407 88 403 117 405 142"/><path class="nd-stroke" pathLength="100" style="animation-duration:0.12s;animation-delay:1.27s" d="M432 103 C419 112 410 121 406 130 C419 127 431 135 439 144"/><path class="nd-stroke" pathLength="100" style="animation-duration:0.19s;animation-delay:1.38s" d="M466 142 C470 110 476 79 485 55 C512 50 533 72 528 103 C523 134 496 147 466 142 C481 129 495 104 501 76"/><path class="nd-stroke" pathLength="100" style="animation-duration:0.15s;animation-delay:1.55s" d="M540 112 C542 94 560 88 565 102 C570 118 554 134 545 125 C537 117 547 102 563 103 C573 104 579 112 586 120"/><path class="nd-stroke" pathLength="100" style="animation-duration:0.14s;animation-delay:1.69s" d="M606 103 C596 92 582 99 587 112 C591 124 608 124 606 137 C604 150 584 150 578 139"/><path class="nd-stroke" pathLength="100" style="animation-duration:0.14s;animation-delay:1.81s" d="M626 60 C621 90 618 118 624 137 C628 148 642 144 649 133"/><path class="nd-stroke" pathLength="100" style="animation-duration:0.07s;animation-delay:1.94s" d="M608 97 C622 91 638 91 651 95"/>'
    +'<path class="nd-line" pathLength="100" style="animation-delay:2.01s" d="M70 172 C 260 196, 480 150, 630 168"/></svg>';
  document.body.appendChild(d);
  var gone=false;
  function hide(){ if(gone) return; gone=true; d.classList.add('nd-done');
    setTimeout(function(){ d.remove(); },650); }
  d.addEventListener('click',hide);
  setTimeout(hide,2450);
})();
