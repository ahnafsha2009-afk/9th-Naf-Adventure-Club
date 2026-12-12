/* NAF home page, design 3: night camp.
   <script src="js/hero-fx.js"></script> */
(() => {
  const hero = document.querySelector('#p-home .hero');
  if (!hero) return;

  document.head.insertAdjacentHTML('beforeend', `
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cinzel:wght@900&display=swap">
  <style>
  #p-home .hero{position:relative;overflow:hidden;isolation:isolate;text-align:center;min-height:calc(100vh - 100px);padding:48px 18px 240px}
  #p-home .sky,#p-home .camp{position:absolute;left:0;width:100%;z-index:-1;pointer-events:none}
  #p-home .sky{top:0;height:100%}
  #p-home .camp{bottom:0;height:260px}
  #p-home .hero h1{font-family:Cinzel,serif;font-weight:900;font-size:clamp(2.2rem,6vw,5rem);line-height:1.12;margin:18px 0 28px}
  #p-home .hero h1 span{display:block;background:linear-gradient(#fff3da 35%,#ffb08f 70%,#ff5c93);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;filter:drop-shadow(0 0 18px rgba(255,92,147,.45))}
  #p-home .cd{justify-content:center}
  #p-home .cd>*{border-radius:50%!important;width:96px;height:96px;min-width:0!important;padding:0!important;display:flex;flex-direction:column;align-items:center;justify-content:center;border:2px dashed #ffd3a5!important}
  #p-home .star{animation:blink 3s ease-in-out infinite}
  #p-home .shoot{opacity:0;animation:shoot 7s linear infinite}
  #p-home .flame{transform-origin:50% 100%;transform-box:fill-box;animation:flame .45s ease-in-out infinite alternate}
  #p-home .glow{animation:blink 1.3s ease-in-out infinite}
  @keyframes blink{50%{opacity:.25}}
  @keyframes shoot{0%{opacity:1;transform:translate(0,0)}14%,100%{opacity:0;transform:translate(-320px,160px)}}
  @keyframes flame{to{transform:scale(.85,1.2) skewX(6deg)}}
  @media (max-width:600px){#p-home .cd>*{width:70px;height:70px}}
  @media (prefers-reduced-motion:reduce){#p-home .hero svg *{animation:none!important}}
  </style>`);

  const stars = Array.from({ length: 90 }, () =>
    `<circle class="star" cx="${Math.random() * 100}%" cy="${Math.random() * 70}%" r="${Math.random() * 1.5 + .5}" style="animation-delay:-${Math.random() * 3}s"/>`).join('');

  const pines = Array.from({ length: 34 }, (_, i) => {
    const x = i * 44, t = 90 + (i * 37 % 60);
    if (x > 920 && x < 1220) return ''; // clearing for the camp
    return `<path d="M${x} ${t}l24 45h-12l20 40h-14l22 45h-80l22-45h-14l20-40h-12z"/>`;
  }).join('');

  hero.insertAdjacentHTML('afterbegin', `
  <svg class="sky" aria-hidden="true">
    <g fill="#ffe9c7">${stars}</g>
    <svg x="80%" y="8%" overflow="visible">
      <circle r="46" fill="#ffe3b8"/><circle r="70" fill="#ffd3a5" opacity=".12"/>
      <line class="shoot" x1="0" y1="20" x2="70" y2="-15" stroke="#fff3da" stroke-width="2"/>
    </svg>
  </svg>
  <svg class="camp" viewBox="0 0 1440 260" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <path fill="#4a0724" d="M0 200Q250 110 520 190T1050 175T1440 160V260H0Z"/><g transform="translate(70 195) scale(1.1)"><path fill="#3f0620" d="M0-90L26-45H12L34-8H16L40 30H-40L-16-8H-34L-12-45H-26Z"/></g><g transform="translate(140 205) scale(0.75)"><path fill="#3f0620" d="M0-90L26-45H12L34-8H16L40 30H-40L-16-8H-34L-12-45H-26Z"/></g><g transform="translate(1270 200) scale(0.8)"><path fill="#3f0620" d="M0-90L26-45H12L34-8H16L40 30H-40L-16-8H-34L-12-45H-26Z"/></g><g transform="translate(1350 190) scale(1.15)"><path fill="#3f0620" d="M0-90L26-45H12L34-8H16L40 30H-40L-16-8H-34L-12-45H-26Z"/></g><path fill="#23000f" d="M0 225Q360 190 720 222T1440 212V260H0Z"/>
  </svg>`);
})();

/* UI/UX upgrades for the whole site */
(() => {
  document.head.insertAdjacentHTML('beforeend', `
  <style>
  html{scroll-behavior:smooth}
  nav{position:sticky;top:0;z-index:20;backdrop-filter:blur(14px);transition:box-shadow .3s,padding .3s}
  nav.scrolled{box-shadow:0 8px 30px rgba(0,0,0,.45);padding-top:6px!important;padding-bottom:6px!important}
  nav .nl{position:relative}
  nav .nl::after{content:'';position:absolute;left:0;right:0;bottom:-6px;height:3px;border-radius:3px;background:linear-gradient(90deg,#ff5c93,#ffd3a5);transform:scaleX(0);transition:transform .25s}
  nav .nl:hover::after,nav .nl.active::after{transform:scaleX(1)}
  .btn,.tab{transition:transform .2s,box-shadow .2s,filter .2s;cursor:pointer}
  .btn:hover,.tab:hover{transform:translateY(-3px);box-shadow:0 10px 24px rgba(255,92,147,.35);filter:brightness(1.08)}
  .btn:active,.tab:active{transform:scale(.96)}
  :focus-visible{outline:3px solid #ffd3a5;outline-offset:3px}
  section h2,.box h3{font-family:Cinzel,serif}
  #grid>*{transition:transform .25s,box-shadow .25s}
  #grid>*:hover{transform:translateY(-8px);box-shadow:0 16px 36px rgba(0,0,0,.4),0 0 0 1px #ff5c93}
  .ov{backdrop-filter:blur(8px)}
  .box{animation:pop .3s cubic-bezier(.2,.9,.3,1.3)}
  .box input{transition:border-color .2s,box-shadow .2s}
  .box input:focus{border-color:#ff5c93!important;box-shadow:0 0 0 4px rgba(255,92,147,.22);outline:none}
  #up-top{position:fixed;right:18px;bottom:calc(18px + env(safe-area-inset-bottom,0px));width:48px;height:48px;border:0;border-radius:50%;background:linear-gradient(135deg,#ff5c93,#ffd3a5);color:#3a0018;font-size:22px;z-index:15;opacity:0;visibility:hidden;transition:.3s;cursor:pointer}
  #up-top.show{opacity:1;visibility:visible}
  @keyframes pop{from{opacity:0;transform:translateY(24px) scale(.94)}}
  @media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}.box{animation:none}.btn,.tab,#grid>*{transition:none}}
  </style>`);

  const nav = document.querySelector('nav');
  const top = document.createElement('button');
  top.id = 'up-top';
  top.textContent = '↑';
  top.setAttribute('aria-label', 'Back to top');
  top.onclick = () => scrollTo({ top: 0 });
  document.body.appendChild(top);

  addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', scrollY > 20);
    top.classList.toggle('show', scrollY > 300);
  }, { passive: true });

  // highlight the current page in the menu
  const mark = () => document.querySelectorAll('nav .nl').forEach(a =>
    a.classList.toggle('active', a.hash === (location.hash || '#home')));
  addEventListener('hashchange', mark);
  mark();

  // Esc closes an open popup, using its own close button
  addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    document.querySelectorAll('.ov').forEach(o => {
      if (o.offsetParent !== null || getComputedStyle(o).display !== 'none') o.querySelector('[data-close]')?.click();
    });
  });
})();

/* Compass decorations on every page + puffy buttons */
(() => {
  document.head.insertAdjacentHTML('beforeend', `
  <style>
  #aurora{position:fixed;inset:0;z-index:1;overflow:hidden;pointer-events:none}
  #aurora .compass{position:absolute;width:420px;height:420px;opacity:.13;animation:turn 80s linear infinite}
  #aurora .compass:first-child{left:-160px;top:18%}
  #aurora .compass:nth-child(2){right:-150px;bottom:-90px;animation-direction:reverse}
  #aurora .hills{position:absolute;bottom:0;width:100%;height:170px;opacity:.3}
  @keyframes turn{to{transform:rotate(360deg)}}
  .btn.puff{animation:puff .4s ease-out}
  @keyframes puff{45%{transform:scale(1.22);box-shadow:0 0 0 14px rgba(255,92,147,.2)}}
  @media (prefers-reduced-motion:reduce){#aurora .compass,.btn.puff{animation:none}}
  </style>`);

  // the hill layer shows on the other pages; the home page already has the camp
  document.body.insertAdjacentHTML('afterbegin', `<div id="aurora" aria-hidden="true">
    <svg class="hills" viewBox="0 0 1440 170" preserveAspectRatio="none"><path fill="none" stroke="#ffd3a5" stroke-width="2" d="M0 130L240 40L430 120L690 20L930 125L1180 55L1440 115"/></svg></div>`);
  const hills = document.querySelector('#aurora .hills');
  const sync = () => hills.style.display = (location.hash || '#home') === '#home' ? 'none' : '';
  addEventListener('hashchange', sync);
  sync();

  document.addEventListener('click', e => {
    const b = e.target.closest('.btn, .tab');
    if (!b) return;
    b.classList.remove('puff');
    void b.offsetWidth; // restart the animation
    b.classList.add('puff');
    setTimeout(() => b.classList.remove('puff'), 400);
    const link = b.closest('a[href^="#"]');
    if (link) { // let the puff finish before changing page
      e.preventDefault();
      setTimeout(() => location.hash = link.hash, 350);
    }
  });
})();

/* Festival flags, nicer pills/button, and the welcome cartoon */
(() => {
  document.head.insertAdjacentHTML('beforeend', `
  <style>
  #p-home .birds{position:absolute;top:14%;left:8%;width:120px;animation:fly 18s ease-in-out infinite alternate;pointer-events:none}
  #p-home .leaf{position:absolute;top:-20px;width:16px;height:16px;border-radius:0 100%;background:#8fbf6a;opacity:.6;animation:fall 14s linear infinite;pointer-events:none}
  @keyframes fly{to{transform:translate(90px,-20px)}}
  @keyframes fall{to{transform:translate(70px,100vh) rotate(420deg)}}
  @media (prefers-reduced-motion:reduce){#p-home .birds,#p-home .leaf{animation:none}}
  #p-home .flags{position:absolute;top:0;left:0;width:100%;height:56px;pointer-events:none}
  #p-home .pill{display:inline-block;border:1px solid rgba(255,211,165,.5);box-shadow:inset 0 0 18px rgba(255,92,147,.2),0 8px 24px rgba(0,0,0,.25);transition:transform .25s}
  #p-home .pill:hover{transform:translateY(-4px) rotate(-1deg)}
  #p-home .hero a .btn{box-shadow:0 0 30px rgba(255,92,147,.55)}
  #hello{position:fixed;inset:0;z-index:100;display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(35,0,15,.82);backdrop-filter:blur(10px);transition:opacity .4s}
  #hello.bye{opacity:0;pointer-events:none}
  #hello div{width:min(360px,100%);text-align:center}
  #hello svg{width:210px;animation:hop 1.4s ease-in-out infinite}
  #hello p{font-family:Cinzel,serif;font-weight:900;font-size:1.35rem;color:#3a0018;background:#fff3da;border-radius:26px;padding:18px;margin:0 0 14px;animation:say .5s .2s cubic-bezier(.2,.9,.3,1.5) both}
  #hello button{border:0;border-radius:40px;padding:14px 44px;font-size:1.1rem;font-weight:700;color:#3a0018;background:linear-gradient(90deg,#ff5c93,#ffd3a5)}
  #hello .eye{transform-box:fill-box;transform-origin:center;animation:wink 3s infinite}
  @keyframes hop{50%{transform:translateY(-12px)}}
  @keyframes say{from{opacity:0;transform:scale(.5)}}
  @keyframes wink{94%{transform:scaleY(.1)}}
  @media (prefers-reduced-motion:reduce){#hello *{animation:none!important}}
  </style>`);

  // a few birds and drifting leaves
  document.querySelector('#p-home .hero')?.insertAdjacentHTML('beforeend',
    `<svg class="birds" viewBox="0 0 120 50" aria-hidden="true"><path d="M5 20q10-10 18 0q8-10 18 0M55 36q8-8 14 0q6-8 14 0M80 12q6-6 11 0q5-6 11 0" fill="none" stroke="#ffd3a5" stroke-width="2.5" stroke-linecap="round"/></svg>` +
    [8, 27, 68, 90].map((x, i) => `<i class="leaf" style="left:${x}%;animation-delay:-${i * 3}s" aria-hidden="true"></i>`).join(''));

  document.body.insertAdjacentHTML('beforeend', `
  <div id="hello" role="dialog" aria-modal="true" aria-label="Welcome"><div>
    <p>Aww! You wanna buy our segments? 🥺</p>
    <svg viewBox="0 0 200 190" aria-hidden="true">
      <path d="M32 82Q18 20 76 42ZM168 82Q182 20 124 42Z" fill="#c4512f" stroke="#fff3da" stroke-width="7" stroke-linejoin="round"/>
      <ellipse cx="100" cy="108" rx="80" ry="68" fill="#e0693c"/>
      <g fill="#fff3da"><ellipse cx="55" cy="127" rx="31" ry="26"/><ellipse cx="145" cy="127" rx="31" ry="26"/><ellipse cx="100" cy="138" rx="36" ry="27"/><ellipse cx="68" cy="75" rx="15" ry="9"/><ellipse cx="132" cy="75" rx="15" ry="9"/></g>
      <g class="eye" fill="#2b0013"><circle cx="68" cy="103" r="15"/><circle cx="132" cy="103" r="15"/></g>
      <g fill="#fff"><circle cx="73" cy="97" r="6"/><circle cx="137" cy="97" r="6"/><circle cx="63" cy="109" r="2.5"/><circle cx="127" cy="109" r="2.5"/></g>
      <g fill="#ff5c93" opacity=".55"><ellipse cx="44" cy="129" rx="13" ry="8"/><ellipse cx="156" cy="129" rx="13" ry="8"/></g>
      <ellipse cx="100" cy="123" rx="10" ry="7" fill="#2b0013"/>
      <path d="M86 137q7 9 14 0q7 9 14 0" fill="none" stroke="#2b0013" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M100 42Q104 6 142 10Q136 42 100 42Z" fill="#8fbf6a"/><path d="M100 42L128 20" stroke="#4f7a3a" stroke-width="2.5"/>
      <g fill="#7a2a1c"><ellipse cx="66" cy="172" rx="20" ry="13"/><ellipse cx="134" cy="172" rx="20" ry="13"/></g>
    </svg><br>
    <button type="button">Yes! 🎉</button>
  </div></div>`);

  const hello = document.getElementById('hello');
  const yes = hello.querySelector('button');
  document.documentElement.style.overflow = 'hidden';
  yes.focus();
  yes.onclick = () => {
    hello.classList.add('bye');
    document.documentElement.style.overflow = '';
    setTimeout(() => hello.remove(), 400);
  };
})();

/* Phone layout, also covers the extra buttons shown after login */
document.head.insertAdjacentHTML('beforeend', `
<style>
body{overflow-x:hidden}
#hello,.ov{overflow-y:auto}
#hello>div{margin:auto}
@media (max-width:700px){
  nav{flex-wrap:wrap;justify-content:center;gap:8px;padding:8px 10px!important}
  nav .sp{display:none}
  nav .brand{width:100%;justify-content:center}
  nav .brand img{height:38px;width:auto}
  nav .nl{font-size:.9rem;margin:0 6px}
  nav .btn{font-size:.82rem;padding:8px 12px}
  .box{width:100%;max-width:94vw;max-height:88vh;overflow-y:auto;box-sizing:border-box}
  .box input{width:100%;box-sizing:border-box;font-size:16px}
  #grid{grid-template-columns:1fr!important}
  #p-home .hero .pill{margin:5px}
  #p-home .cd{display:flex;gap:8px}
  #p-home .birds{width:80px;top:6px}
}
</style>`);

/* Animations for Segments / Tickets, and live chat (Tawk.to) */
(() => {
  // Paste the two IDs from Tawk.to here. Link looks like https://tawk.to/chat/PROPERTY_ID/WIDGET_ID
  const PROPERTY_ID = '6b1d42a85cd76343c4152e8b';
  const WIDGET_ID = '1k9l4oolo';

  document.head.insertAdjacentHTML('beforeend', `
  <style>
  #p-segments h2,#p-tickets h2,#p-segments .mut,#p-tickets .mut{animation:slide .6s both}
  #p-segments .tabs{animation:slide .6s .1s both}
  #grid>*,#tgrid>*{animation:card .55s backwards cubic-bezier(.2,.9,.3,1.2)}
  #grid>:nth-child(2),#tgrid>:nth-child(2){animation-delay:.08s}
  #grid>:nth-child(3){animation-delay:.16s}
  #grid>:nth-child(4){animation-delay:.24s}
  #grid>:nth-child(n+5){animation-delay:.32s}
  @keyframes slide{from{opacity:0;transform:translateX(-30px)}}
  @keyframes card{from{opacity:0;transform:translateY(40px) scale(.92)}}
  #up-top{right:auto;left:18px}
  @media (prefers-reduced-motion:reduce){#p-segments *,#p-tickets *{animation:none!important}}
  </style>`);

  if (!PROPERTY_ID || !WIDGET_ID) return; // chat stays off until the IDs are filled in
  window.Tawk_API = window.Tawk_API || {};
  window.Tawk_LoadStart = new Date();
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://embed.tawk.to/${PROPERTY_ID}/${WIDGET_ID}`;
  s.crossOrigin = '*';
  document.body.appendChild(s);
})();
