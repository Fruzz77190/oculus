(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var e=10,t=class{nodes=null;enabled=!0;fading=!1;setEnabled(e){this.enabled=e,!e&&this.nodes&&this.stop(.6)}isEnabled(){return this.enabled}async start(){if(!this.enabled)return;if(this.nodes){await this.resume();return}let t=new AudioContext;t.state===`suspended`&&await t.resume();let r=t.createGain();r.gain.value=0,r.connect(t.destination);let i=t.createBiquadFilter();i.type=`lowpass`,i.frequency.value=680,i.Q.value=.55,i.connect(r);let a=t.createGain();a.gain.value=.7,a.connect(i);let o=[{freq:65.41,type:`sine`,gain:.22,detune:0},{freq:98,type:`sine`,gain:.16,detune:-4},{freq:130.81,type:`triangle`,gain:.08,detune:3},{freq:196,type:`sine`,gain:.07,detune:-6},{freq:261.63,type:`sine`,gain:.035,detune:5},{freq:329.63,type:`sine`,gain:.02,detune:-2}],s=[],c=t.currentTime;for(let e of o){let n=t.createOscillator();n.type=e.type,n.frequency.value=e.freq,n.detune.value=e.detune;let r=t.createGain();r.gain.value=e.gain,n.connect(r),r.connect(a),n.start(c),s.push(n)}let l=t.createOscillator();l.type=`sine`,l.frequency.value=.05;let u=t.createGain();u.gain.value=180,l.connect(u),u.connect(i.frequency),l.start(c);let d=t.createOscillator();d.type=`sine`,d.frequency.value=e;let f=t.createGain();f.gain.value=.04,d.connect(f),f.connect(a.gain),d.start(c);let p=t.createGain();p.gain.value=.012;let m=t.createBiquadFilter();m.type=`lowpass`,m.frequency.value=420,m.Q.value=.4;let h=t.createBufferSource();h.buffer=n(t,6),h.loop=!0,h.connect(m),m.connect(p),p.connect(r),h.start(c),r.gain.cancelScheduledValues(c),r.gain.setValueAtTime(0,c),r.gain.linearRampToValueAtTime(.85,c+3.5),this.nodes={ctx:t,master:r,oscillators:s,noise:h,lfo:l,pulseLfo:d}}async pause(){if(!this.nodes)return;let{ctx:e,master:t}=this.nodes,n=e.currentTime;t.gain.cancelScheduledValues(n),t.gain.setValueAtTime(t.gain.value,n),t.gain.linearRampToValueAtTime(1e-4,n+.5),window.setTimeout(()=>{this.nodes&&e.state===`running`&&e.suspend()},520)}async resume(){if(!this.enabled||!this.nodes)return;let{ctx:e,master:t}=this.nodes;e.state===`suspended`&&await e.resume();let n=e.currentTime;t.gain.cancelScheduledValues(n),t.gain.setValueAtTime(Math.max(t.gain.value,1e-4),n),t.gain.linearRampToValueAtTime(.85,n+1.4)}async stop(e=1.8){if(!this.nodes||this.fading)return;this.fading=!0;let t=this.nodes,{ctx:n,master:r}=t,i=n.currentTime;r.gain.cancelScheduledValues(i),r.gain.setValueAtTime(Math.max(r.gain.value,1e-4),i),r.gain.linearRampToValueAtTime(1e-4,i+e),window.setTimeout(()=>{try{for(let e of t.oscillators)e.stop();t.lfo.stop(),t.pulseLfo.stop(),t.noise.stop()}catch{}t.ctx.close(),this.nodes=null,this.fading=!1},e*1e3+50)}};function n(e,t){let n=Math.floor(e.sampleRate*t),r=e.createBuffer(2,n,e.sampleRate);for(let e=0;e<2;e++){let t=r.getChannelData(e),i=0,a=0,o=0,s=0,c=0,l=0,u=0;for(let e=0;e<n;e++){let n=Math.random()*2-1;i=.99886*i+n*.0555179,a=.99332*a+n*.0750759,o=.969*o+n*.153852,s=.8665*s+n*.3104856,c=.55*c+n*.5329522,l=-.7616*l-n*.016898;let r=i+a+o+s+c+l+u+n*.5362;u=n*.115926,t[e]=r*.08}}return r}function r(e,t){let n=Math.sin(e),r=Math.cos(e),i=1+n*n,a=t*Math.SQRT2;return{x:a*r/i,y:a*n*r/i}}function i(e=720){let t=new Float64Array(e+1),n=new Float64Array(e+1),i=0,a=r(0,1);t[0]=0,n[0]=0;for(let o=1;o<=e;o++){let s=o/e*Math.PI*2,c=r(s,1),l=c.x-a.x,u=c.y-a.y;i+=Math.hypot(l,u),t[o]=s,n[o]=i,a=c}return{ts:t,lengths:n,total:i}}function a(e,t){let{ts:n,lengths:r,total:i}=e;if(i===0)return 0;let a=(t%i+i)%i,o=0,s=r.length-1;for(;o<s;){let e=o+s>>1;r[e]<a?o=e+1:s=e}let c=Math.max(1,o),l=r[c-1],u=r[c],d=n[c-1],f=n[c],p=u===l?0:(a-l)/(u-l);return d+(f-d)*p}function o(e,t,n){let r=[];for(let i=0;i<e;i++)r.push({x:Math.random()*t,y:Math.random()*n,r:.6+Math.random()*2.2,a:.08+Math.random()*.35,vx:(Math.random()-.5)*8,vy:-4-Math.random()*10,twinkle:Math.random()*Math.PI*2});return r}function s(e,t,n,r){for(let i of e)i.x+=i.vx*t,i.y+=i.vy*t,i.twinkle+=t*(1.2+i.r),(i.y<-10||i.x<-20||i.x>n+20)&&(i.x=Math.random()*n,i.y=r+10+Math.random()*40,i.vy=-4-Math.random()*10)}function c(e,t,n,r){return{x:e+Math.sin(r)*n,y:t+Math.cos(r)*n}}var l={lent:.85,moyen:1.25,rapide:1.85},u=38*Math.PI/180,d={lent:140,moyen:200,rapide:330},f={lent:`Lent`,moyen:`Moyen`,rapide:`Rapide`},p={300:`5 min`,600:`10 min`,900:`15 min`},m={huit:`Huit couché`,pendule:`Pendule`},h=document.querySelector(`#app`),g={exercise:`huit`,duration:600,speed:`moyen`,running:!1,paused:!1,direction:1,elapsed:0,arcPos:0,phase:0,lastTs:0,reversedOnce:!1,soundEnabled:!0,wakeLock:null},_=new t,v=i(),y=[];h.innerHTML=`
  <div class="app-shell">
    <section class="screen intro is-active" data-screen="intro" aria-label="Accueil">
      <div class="intro-inner">
        <header class="brand">
          <svg class="brand-mark" viewBox="0 0 72 36" fill="none" aria-hidden="true">
            <path
              d="M4 18c0-6.5 5.2-11.5 11.5-11.5 8 0 12.5 11.5 20.5 11.5s12.5-11.5 20.5-11.5C62.8 6.5 68 11.5 68 18s-5.2 11.5-11.5 11.5c-8 0-12.5-11.5-20.5-11.5s-12.5 11.5-20.5 11.5C9.2 29.5 4 24.5 4 18z"
              stroke="currentColor"
              stroke-width="3.5"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
          <h1>Oculus</h1>
          <p>
            Améliorez votre lecture et votre concentration en suivant deux yeux le point lumineux
          </p>
        </header>

        <ol class="steps">
          <li><span>1</span>Placez-vous à environ un bras de l’écran, dans un endroit calme.</li>
          <li><span>2</span>Gardez la tête immobile et suivez uniquement le point du regard.</li>
          <li><span>3</span>Sur téléphone, tournez l’appareil en mode paysage pour utiliser toute la largeur.</li>
        </ol>

        <div class="controls">
          <div class="control-row">
            <label>
              Exercice
              <strong data-exercise-label>Huit couché</strong>
            </label>
            <div class="exercise-picker" role="group" aria-label="Choix de l’exercice">
              <button type="button" class="exercise-card is-selected" data-exercise="huit">
                <span class="exercise-card-icon" aria-hidden="true">∞</span>
                <span class="exercise-card-title">Huit couché</span>
                <span class="exercise-card-text">Suivi sur le symbole de l’infini</span>
              </button>
              <button type="button" class="exercise-card" data-exercise="pendule">
                <span class="exercise-card-icon" aria-hidden="true">◐</span>
                <span class="exercise-card-title">Pendule</span>
                <span class="exercise-card-text">Balanciers hypnotiques gauche–droite</span>
              </button>
            </div>
          </div>

          <div class="control-row">
            <label>
              Durée
              <strong data-duration-label>10 min</strong>
            </label>
            <div class="segmented" role="group" aria-label="Durée de l’exercice">
              <button type="button" data-duration="300">5 min</button>
              <button type="button" data-duration="600" class="is-selected">10 min</button>
              <button type="button" data-duration="900">15 min</button>
            </div>
          </div>

          <div class="control-row">
            <label>
              Vitesse
              <strong data-speed-label>Moyen</strong>
            </label>
            <div class="segmented" role="group" aria-label="Vitesse du point">
              <button type="button" data-speed="lent">Lent</button>
              <button type="button" data-speed="moyen" class="is-selected">Moyen</button>
              <button type="button" data-speed="rapide">Rapide</button>
            </div>
          </div>

          <div class="control-row">
            <label>
              Ambiance
              <strong data-sound-label>Ondes alpha</strong>
            </label>
            <div class="segmented segmented-2" role="group" aria-label="Musique d’ambiance">
              <button type="button" data-sound="on" class="is-selected">Activée</button>
              <button type="button" data-sound="off">Coupée</button>
            </div>
          </div>

          <button type="button" class="cta" data-action="start">Commencer</button>
        </div>

        <p class="hint">Casque conseillé pour les ondes alpha. Sur PC, l’exercice s’ouvre en plein écran.</p>
      </div>
    </section>

    <section class="screen exercise" data-screen="exercise" aria-label="Exercice">
      <canvas class="exercise-canvas" aria-hidden="true"></canvas>
      <div class="exercise-ui">
        <div class="top-bar">
          <button type="button" class="icon-btn" data-action="stop" aria-label="Quitter">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
              <path d="M15 6l-6 6 6 6"/>
            </svg>
          </button>
          <div class="pill">Temps <strong data-timer>10:00</strong></div>
          <div class="pill">Sens <strong data-direction>→</strong></div>
          <button type="button" class="icon-btn desktop-only" data-action="fullscreen" aria-label="Plein écran">
            <svg data-fs-icon viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/>
            </svg>
          </button>
        </div>

        <div class="center-prompt" data-prompt>
          <h2 data-prompt-title></h2>
          <p data-prompt-text></p>
        </div>

        <div class="bottom-bar">
          <button type="button" class="action-btn" data-action="toggle-pause">Pause</button>
          <button type="button" class="action-btn" data-action="toggle-sound">Son</button>
          <button type="button" class="action-btn" data-action="reverse">Inverser</button>
        </div>
      </div>
    </section>

    <div class="rotate-gate" data-rotate-gate aria-live="polite">
      <div class="rotate-card">
        <svg class="rotate-icon" viewBox="0 0 72 72" fill="none" aria-hidden="true">
          <rect x="18" y="10" width="28" height="48" rx="5" stroke="currentColor" stroke-width="3"/>
          <circle cx="32" cy="50" r="2.5" fill="currentColor"/>
        </svg>
        <h2>Tournez l’écran</h2>
        <p>Pour profiter de toute la largeur, utilisez le mode paysage.</p>
      </div>
    </div>
  </div>
`;var b=h.querySelector(`[data-screen="intro"]`),x=h.querySelector(`[data-screen="exercise"]`),S=h.querySelector(`.exercise-canvas`),C=S.getContext(`2d`),w=h.querySelector(`[data-timer]`),T=h.querySelector(`[data-direction]`),E=h.querySelector(`[data-action="toggle-pause"]`),D=h.querySelector(`[data-prompt]`),O=h.querySelector(`[data-prompt-title]`),ee=h.querySelector(`[data-prompt-text]`),te=h.querySelector(`[data-duration-label]`),ne=h.querySelector(`[data-speed-label]`),k=h.querySelector(`[data-sound-label]`),re=h.querySelector(`[data-exercise-label]`),A=h.querySelector(`[data-rotate-gate]`),j=h.querySelector(`[data-action="fullscreen"]`),M=h.querySelector(`[data-action="toggle-sound"]`),N=h.querySelector(`[data-fs-icon]`),P=0,F=0,I=1,L=`M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3`,R=`M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3`;function z(){return!!document.fullscreenElement}function B(){let e=z();j.setAttribute(`aria-label`,e?`Quitter le plein écran`:`Plein écran`);let t=N.querySelector(`path`);t&&t.setAttribute(`d`,e?R:L)}async function V(){if(!z())try{await document.documentElement.requestFullscreen()}catch{}}async function H(){if(z())try{await document.exitFullscreen()}catch{}}async function ie(){z()?await H():await V()}function U(e){b.classList.toggle(`is-active`,e===`intro`),x.classList.toggle(`is-active`,e===`exercise`),x.dataset.mode=g.exercise,W()}function W(){let e=x.classList.contains(`is-active`)&&window.matchMedia(`(orientation: portrait) and (max-width: 900px) and (hover: none)`).matches;A.classList.toggle(`is-visible`,e)}function ae(e){let t=Math.max(0,Math.ceil(e));return`${Math.floor(t/60)}:${(t%60).toString().padStart(2,`0`)}`}function G(){w.textContent=ae(Math.max(0,g.duration-g.elapsed)),T.textContent=g.direction>0?`→`:`←`,E.textContent=g.paused?`Reprendre`:`Pause`,M.textContent=g.soundEnabled?`Son`:`Muet`}function K(e,t,n=1600){O.textContent=e,ee.textContent=t,D.classList.add(`is-visible`),window.clearTimeout(P),P=window.setTimeout(()=>{D.classList.remove(`is-visible`)},n)}async function q(){try{`wakeLock`in navigator&&(g.wakeLock=await navigator.wakeLock.request(`screen`),g.wakeLock.addEventListener(`release`,()=>{g.wakeLock=null}))}catch{}}async function J(){try{await g.wakeLock?.release()}catch{}g.wakeLock=null}function Y(){I=Math.min(window.devicePixelRatio||1,2);let{clientWidth:e,clientHeight:t}=S;S.width=Math.max(1,Math.floor(e*I)),S.height=Math.max(1,Math.floor(t*I)),C.setTransform(I,0,0,I,0,0),(y.length===0||g.exercise===`pendule`)&&(y=o(48,e,t))}function X(){let e=Math.min(S.clientWidth,S.clientHeight)*.1,t=S.clientWidth-e*2,n=S.clientHeight-e*2,r=t/(2*Math.SQRT2),i=n/Math.SQRT2;return Math.min(r,i)}function oe(){let e=S.clientWidth,t=S.clientHeight,n=C.createRadialGradient(e*.5,t*.5,0,e*.5,t*.5,Math.max(e,t)*.72);n.addColorStop(0,`#121f1c`),n.addColorStop(1,`#070d0c`),C.fillStyle=n,C.fillRect(0,0,e,t);let i=X(),o=e/2,s=t/2;C.beginPath();for(let e=0;e<=240;e++){let t=r(e/240*Math.PI*2,i),n=o+t.x,a=s+t.y;e===0?C.moveTo(n,a):C.lineTo(n,a)}C.strokeStyle=`rgba(183, 207, 198, 0.12)`,C.lineWidth=2,C.stroke();let c=r(a(v,g.arcPos),i),l=o+c.x,u=s+c.y,d=C.createRadialGradient(l,u,0,l,u,28);d.addColorStop(0,`rgba(232, 184, 109, 0.35)`),d.addColorStop(1,`rgba(232, 184, 109, 0)`),C.fillStyle=d,C.beginPath(),C.arc(l,u,28,0,Math.PI*2),C.fill(),C.beginPath(),C.arc(l,u,10,0,Math.PI*2),C.fillStyle=`#f2c984`,C.fill(),C.beginPath(),C.arc(l-2.5,u-2.5,3,0,Math.PI*2),C.fillStyle=`rgba(255, 255, 255, 0.45)`,C.fill()}function se(e){let t=S.clientWidth,n=S.clientHeight,r=C.createRadialGradient(t*.5,n*.15,0,t*.5,n*.55,Math.max(t,n)*.85);r.addColorStop(0,`#1a1428`),r.addColorStop(.45,`#0d101c`),r.addColorStop(1,`#050308`),C.fillStyle=r,C.fillRect(0,0,t,n);let i=C.createRadialGradient(t*.08,n*.75,0,t*.08,n*.75,t*.35);i.addColorStop(0,`rgba(180, 90, 40, 0.18)`),i.addColorStop(1,`rgba(180, 90, 40, 0)`),C.fillStyle=i,C.fillRect(0,0,t,n);let a=C.createRadialGradient(t*.92,n*.7,0,t*.92,n*.7,t*.32);a.addColorStop(0,`rgba(90, 70, 160, 0.16)`),a.addColorStop(1,`rgba(90, 70, 160, 0)`),C.fillStyle=a,C.fillRect(0,0,t,n),s(y,e,t,n);for(let e of y){let t=.55+.45*Math.sin(e.twinkle);C.beginPath(),C.arc(e.x,e.y,e.r,0,Math.PI*2),C.fillStyle=`rgba(220, 200, 255, ${e.a*t})`,C.fill()}let o=t*.5,l=n*.08,d=Math.min(n*.72,t*.42),f=c(o,l,d,u*Math.sin(g.phase));C.beginPath(),C.arc(o,l,d,Math.PI/2-u,Math.PI/2+u),C.strokeStyle=`rgba(190, 170, 255, 0.08)`,C.lineWidth=2,C.stroke();let p=C.createLinearGradient(o,l,f.x,f.y);p.addColorStop(0,`rgba(240, 220, 170, 0.15)`),p.addColorStop(1,`rgba(240, 200, 120, 0.85)`),C.beginPath(),C.moveTo(o,l),C.lineTo(f.x,f.y),C.strokeStyle=p,C.lineWidth=2.5,C.stroke(),C.beginPath(),C.arc(o,l,10,0,Math.PI*2),C.fillStyle=`#2a2438`,C.fill(),C.beginPath(),C.arc(o,l,5,0,Math.PI*2),C.fillStyle=`#e8c27a`,C.fill();let m=Math.min(t,n)*.075,h=C.createRadialGradient(f.x,f.y,m*.2,f.x,f.y,m*3.2);h.addColorStop(0,`rgba(255, 214, 140, 0.55)`),h.addColorStop(.35,`rgba(180, 120, 255, 0.18)`),h.addColorStop(1,`rgba(180, 120, 255, 0)`),C.fillStyle=h,C.beginPath(),C.arc(f.x,f.y,m*3.2,0,Math.PI*2),C.fill();let _=C.createRadialGradient(f.x-m*.3,f.y-m*.35,m*.1,f.x,f.y,m);_.addColorStop(0,`#fff6d8`),_.addColorStop(.35,`#f0c57d`),_.addColorStop(.75,`#c9894a`),_.addColorStop(1,`#6a3d2a`),C.beginPath(),C.arc(f.x,f.y,m,0,Math.PI*2),C.fillStyle=_,C.fill(),C.beginPath(),C.arc(f.x,f.y,m*.62,0,Math.PI*2),C.strokeStyle=`rgba(255, 240, 200, 0.35)`,C.lineWidth=1.5,C.stroke(),C.beginPath(),C.arc(f.x-m*.28,f.y-m*.3,m*.18,0,Math.PI*2),C.fillStyle=`rgba(255, 255, 255, 0.55)`,C.fill();let v=Math.min(n*.92,f.y+(n-f.y)*.35),b=C.createRadialGradient(f.x,v,0,f.x,v,m*2.4);b.addColorStop(0,`rgba(240, 190, 120, 0.12)`),b.addColorStop(1,`rgba(240, 190, 120, 0)`),C.fillStyle=b,C.beginPath(),C.ellipse(f.x,v,m*2.2,m*.55,0,0,Math.PI*2),C.fill()}function Z(e=0){let t=S.clientWidth,n=S.clientHeight;C.clearRect(0,0,t,n),g.exercise===`pendule`?se(e):oe()}function Q(e){if(!g.running)return;g.lastTs||=e;let t=Math.min(.05,(e-g.lastTs)/1e3);g.lastTs=e;let n=A.classList.contains(`is-visible`);if(!g.paused&&!n){if(g.exercise===`huit`){let e=X(),n=d[g.speed]/Math.max(e,1);g.arcPos+=g.direction*n*t}else{let e=l[g.speed];g.phase+=g.direction*e*t}if(g.elapsed+=t,!g.reversedOnce&&g.elapsed>=g.duration/2&&(g.reversedOnce=!0,g.direction=-1,K(`Changez de sens`,`Continuez à suivre le mouvement dans l’autre direction.`)),g.elapsed>=g.duration){le();return}G()}Z(g.paused||n?0:t),F=requestAnimationFrame(Q)}async function ce(){g.running=!0,g.paused=!1,g.direction=1,g.elapsed=0,g.arcPos=0,g.phase=0,g.lastTs=0,g.reversedOnce=!1,G(),U(`exercise`),await _.start(),window.matchMedia(`(hover: hover) and (pointer: fine)`).matches&&await V(),Y(),Z(0),K(g.exercise===`pendule`?`Suivez le pendule`:`Suivez le point`,`Tête immobile, regard souple.`,1800),await q(),cancelAnimationFrame(F),F=requestAnimationFrame(Q)}async function le(){g.running=!1,cancelAnimationFrame(F),await _.stop(),await J(),await H(),K(`Bravo`,`Exercice terminé. Vous pouvez recommencer.`,2e3),window.setTimeout(()=>{U(`intro`)},1600)}async function ue(){g.running=!1,cancelAnimationFrame(F),await _.stop(),await J(),await H(),U(`intro`)}function de(){g.direction*=-1,G(),K(`Sens inversé`,g.direction>0?`Vers la droite.`:`Vers la gauche.`,1200)}function $(){g.paused=!g.paused,g.lastTs=0,G(),g.paused?(_.pause(),K(`Pause`,`Reprenez quand vous êtes prêt.`,1200)):(_.resume(),D.classList.remove(`is-visible`))}function fe(){g.soundEnabled=!g.soundEnabled,_.setEnabled(g.soundEnabled),k.textContent=g.soundEnabled?`Ondes alpha`:`Coupée`,h.querySelectorAll(`[data-sound]`).forEach(e=>{let t=e.getAttribute(`data-sound`)===`on`;e.classList.toggle(`is-selected`,t===g.soundEnabled)}),G(),g.running&&g.soundEnabled&&!g.paused&&_.start()}h.querySelectorAll(`[data-exercise]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=e.dataset.exercise;g.exercise=t,re.textContent=m[t],h.querySelectorAll(`[data-exercise]`).forEach(t=>{t.classList.toggle(`is-selected`,t===e)})})}),h.querySelectorAll(`[data-duration]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=Number(e.dataset.duration);g.duration=t,te.textContent=p[t],h.querySelectorAll(`[data-duration]`).forEach(t=>{t.classList.toggle(`is-selected`,t===e)})})}),h.querySelectorAll(`[data-speed]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=e.dataset.speed;g.speed=t,ne.textContent=f[t],h.querySelectorAll(`[data-speed]`).forEach(t=>{t.classList.toggle(`is-selected`,t===e)})})}),h.querySelectorAll(`[data-sound]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=e.dataset.sound===`on`;g.soundEnabled=t,_.setEnabled(t),k.textContent=t?`Ondes alpha`:`Coupée`,h.querySelectorAll(`[data-sound]`).forEach(t=>{t.classList.toggle(`is-selected`,t===e)})})}),h.querySelector(`[data-action="start"]`).addEventListener(`click`,()=>{ce()}),h.querySelector(`[data-action="stop"]`).addEventListener(`click`,()=>{ue()}),h.querySelector(`[data-action="reverse"]`).addEventListener(`click`,de),h.querySelector(`[data-action="toggle-sound"]`).addEventListener(`click`,fe),j.addEventListener(`click`,()=>{ie()}),E.addEventListener(`click`,$),S.addEventListener(`pointerdown`,()=>{g.running&&$()}),window.addEventListener(`resize`,()=>{x.classList.contains(`is-active`)&&(Y(),Z(0)),W()}),document.addEventListener(`fullscreenchange`,()=>{B(),x.classList.contains(`is-active`)&&(Y(),Z(0))}),window.addEventListener(`orientationchange`,()=>{window.setTimeout(()=>{W(),x.classList.contains(`is-active`)&&(Y(),Z(0))},120)}),document.addEventListener(`visibilitychange`,()=>{document.visibilityState===`visible`&&g.running&&!g.paused&&q()}),B();