(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var e=10,t=class{nodes=null;enabled=!0;fading=!1;setEnabled(e){this.enabled=e,!e&&this.nodes&&this.stop(.6)}isEnabled(){return this.enabled}async start(){if(!this.enabled)return;if(this.nodes){await this.resume();return}let t=new AudioContext;t.state===`suspended`&&await t.resume();let r=t.createGain();r.gain.value=0,r.connect(t.destination);let i=t.createBiquadFilter();i.type=`lowpass`,i.frequency.value=680,i.Q.value=.55,i.connect(r);let a=t.createGain();a.gain.value=.7,a.connect(i);let o=[{freq:65.41,type:`sine`,gain:.22,detune:0},{freq:98,type:`sine`,gain:.16,detune:-4},{freq:130.81,type:`triangle`,gain:.08,detune:3},{freq:196,type:`sine`,gain:.07,detune:-6},{freq:261.63,type:`sine`,gain:.035,detune:5},{freq:329.63,type:`sine`,gain:.02,detune:-2}],s=[],c=t.currentTime;for(let e of o){let n=t.createOscillator();n.type=e.type,n.frequency.value=e.freq,n.detune.value=e.detune;let r=t.createGain();r.gain.value=e.gain,n.connect(r),r.connect(a),n.start(c),s.push(n)}let l=t.createOscillator();l.type=`sine`,l.frequency.value=.05;let u=t.createGain();u.gain.value=180,l.connect(u),u.connect(i.frequency),l.start(c);let d=t.createOscillator();d.type=`sine`,d.frequency.value=e;let f=t.createGain();f.gain.value=.04,d.connect(f),f.connect(a.gain),d.start(c);let p=t.createGain();p.gain.value=.012;let m=t.createBiquadFilter();m.type=`lowpass`,m.frequency.value=420,m.Q.value=.4;let h=t.createBufferSource();h.buffer=n(t,6),h.loop=!0,h.connect(m),m.connect(p),p.connect(r),h.start(c),r.gain.cancelScheduledValues(c),r.gain.setValueAtTime(0,c),r.gain.linearRampToValueAtTime(.85,c+3.5),this.nodes={ctx:t,master:r,oscillators:s,noise:h,lfo:l,pulseLfo:d}}async pause(){if(!this.nodes)return;let{ctx:e,master:t}=this.nodes,n=e.currentTime;t.gain.cancelScheduledValues(n),t.gain.setValueAtTime(t.gain.value,n),t.gain.linearRampToValueAtTime(1e-4,n+.5),window.setTimeout(()=>{this.nodes&&e.state===`running`&&e.suspend()},520)}async resume(){if(!this.enabled||!this.nodes)return;let{ctx:e,master:t}=this.nodes;e.state===`suspended`&&await e.resume();let n=e.currentTime;t.gain.cancelScheduledValues(n),t.gain.setValueAtTime(Math.max(t.gain.value,1e-4),n),t.gain.linearRampToValueAtTime(.85,n+1.4)}async stop(e=1.8){if(!this.nodes||this.fading)return;this.fading=!0;let t=this.nodes,{ctx:n,master:r}=t,i=n.currentTime;r.gain.cancelScheduledValues(i),r.gain.setValueAtTime(Math.max(r.gain.value,1e-4),i),r.gain.linearRampToValueAtTime(1e-4,i+e),window.setTimeout(()=>{try{for(let e of t.oscillators)e.stop();t.lfo.stop(),t.pulseLfo.stop(),t.noise.stop()}catch{}t.ctx.close(),this.nodes=null,this.fading=!1},e*1e3+50)}};function n(e,t){let n=Math.floor(e.sampleRate*t),r=e.createBuffer(2,n,e.sampleRate);for(let e=0;e<2;e++){let t=r.getChannelData(e),i=0,a=0,o=0,s=0,c=0,l=0,u=0;for(let e=0;e<n;e++){let n=Math.random()*2-1;i=.99886*i+n*.0555179,a=.99332*a+n*.0750759,o=.969*o+n*.153852,s=.8665*s+n*.3104856,c=.55*c+n*.5329522,l=-.7616*l-n*.016898;let r=i+a+o+s+c+l+u+n*.5362;u=n*.115926,t[e]=r*.08}}return r}function r(e,t){let n=Math.sin(e),r=Math.cos(e),i=1+n*n,a=t*Math.SQRT2;return{x:a*r/i,y:a*n*r/i}}function i(e=720){let t=new Float64Array(e+1),n=new Float64Array(e+1),i=0,a=r(0,1);t[0]=0,n[0]=0;for(let o=1;o<=e;o++){let s=o/e*Math.PI*2,c=r(s,1),l=c.x-a.x,u=c.y-a.y;i+=Math.hypot(l,u),t[o]=s,n[o]=i,a=c}return{ts:t,lengths:n,total:i}}function a(e,t){let{ts:n,lengths:r,total:i}=e;if(i===0)return 0;let a=(t%i+i)%i,o=0,s=r.length-1;for(;o<s;){let e=o+s>>1;r[e]<a?o=e+1:s=e}let c=Math.max(1,o),l=r[c-1],u=r[c],d=n[c-1],f=n[c],p=u===l?0:(a-l)/(u-l);return d+(f-d)*p}var o={lent:140,moyen:200,rapide:330},s={lent:`Lent`,moyen:`Moyen`,rapide:`Rapide`},c={300:`5 min`,600:`10 min`,900:`15 min`},l=document.querySelector(`#app`),u={duration:600,speed:`moyen`,running:!1,paused:!1,direction:1,elapsed:0,arcPos:0,lastTs:0,reversedOnce:!1,soundEnabled:!0,wakeLock:null},d=new t,f=i();l.innerHTML=`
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
        <p>Pour tracer le huit couché sur toute la largeur, utilisez le mode paysage.</p>
      </div>
    </div>
  </div>
`;var p=l.querySelector(`[data-screen="intro"]`),m=l.querySelector(`[data-screen="exercise"]`),h=l.querySelector(`.exercise-canvas`),g=h.getContext(`2d`),_=l.querySelector(`[data-timer]`),v=l.querySelector(`[data-direction]`),y=l.querySelector(`[data-action="toggle-pause"]`),b=l.querySelector(`[data-prompt]`),x=l.querySelector(`[data-prompt-title]`),ee=l.querySelector(`[data-prompt-text]`),S=l.querySelector(`[data-duration-label]`),C=l.querySelector(`[data-speed-label]`),w=l.querySelector(`[data-sound-label]`),T=l.querySelector(`[data-rotate-gate]`),E=l.querySelector(`[data-action="fullscreen"]`),D=l.querySelector(`[data-action="toggle-sound"]`),O=l.querySelector(`[data-fs-icon]`),k=0,A=0,j=1,M=`M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3`,N=`M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3`;function P(){return!!document.fullscreenElement}function F(){let e=P();E.setAttribute(`aria-label`,e?`Quitter le plein écran`:`Plein écran`);let t=O.querySelector(`path`);t&&t.setAttribute(`d`,e?N:M)}async function I(){if(P())return;let e=document.documentElement;try{e.requestFullscreen&&await e.requestFullscreen()}catch{}}async function L(){if(P())try{await document.exitFullscreen()}catch{}}async function R(){P()?await L():await I()}function z(e){p.classList.toggle(`is-active`,e===`intro`),m.classList.toggle(`is-active`,e===`exercise`),B()}function B(){let e=m.classList.contains(`is-active`)&&window.matchMedia(`(orientation: portrait) and (max-width: 900px) and (hover: none)`).matches;T.classList.toggle(`is-visible`,e)}function V(e){let t=Math.max(0,Math.ceil(e));return`${Math.floor(t/60)}:${(t%60).toString().padStart(2,`0`)}`}function H(){_.textContent=V(Math.max(0,u.duration-u.elapsed)),v.textContent=u.direction>0?`→`:`←`,y.textContent=u.paused?`Reprendre`:`Pause`,D.textContent=u.soundEnabled?`Son`:`Muet`}function U(e,t,n=1600){x.textContent=e,ee.textContent=t,b.classList.add(`is-visible`),window.clearTimeout(k),k=window.setTimeout(()=>{b.classList.remove(`is-visible`)},n)}async function W(){try{`wakeLock`in navigator&&(u.wakeLock=await navigator.wakeLock.request(`screen`),u.wakeLock.addEventListener(`release`,()=>{u.wakeLock=null}))}catch{}}async function G(){try{await u.wakeLock?.release()}catch{}u.wakeLock=null}function K(){j=Math.min(window.devicePixelRatio||1,2);let{clientWidth:e,clientHeight:t}=h;h.width=Math.max(1,Math.floor(e*j)),h.height=Math.max(1,Math.floor(t*j)),g.setTransform(j,0,0,j,0,0)}function q(){let e=Math.min(h.clientWidth,h.clientHeight)*.1,t=h.clientWidth-e*2,n=h.clientHeight-e*2,r=t/(2*Math.SQRT2),i=n/Math.SQRT2;return Math.min(r,i)}function J(){let e=h.clientWidth,t=h.clientHeight;g.clearRect(0,0,e,t);let n=g.createRadialGradient(e*.5,t*.5,0,e*.5,t*.5,Math.max(e,t)*.72);n.addColorStop(0,`#121f1c`),n.addColorStop(1,`#070d0c`),g.fillStyle=n,g.fillRect(0,0,e,t);let i=q(),o=e/2,s=t/2;g.beginPath();for(let e=0;e<=240;e++){let t=r(e/240*Math.PI*2,i),n=o+t.x,a=s+t.y;e===0?g.moveTo(n,a):g.lineTo(n,a)}g.strokeStyle=`rgba(183, 207, 198, 0.12)`,g.lineWidth=2,g.stroke();let c=r(a(f,u.arcPos),i),l=o+c.x,d=s+c.y,p=g.createRadialGradient(l,d,0,l,d,28);p.addColorStop(0,`rgba(232, 184, 109, 0.35)`),p.addColorStop(1,`rgba(232, 184, 109, 0)`),g.fillStyle=p,g.beginPath(),g.arc(l,d,28,0,Math.PI*2),g.fill(),g.beginPath(),g.arc(l,d,10,0,Math.PI*2),g.fillStyle=`#f2c984`,g.fill(),g.beginPath(),g.arc(l-2.5,d-2.5,3,0,Math.PI*2),g.fillStyle=`rgba(255, 255, 255, 0.45)`,g.fill()}function Y(e){if(!u.running)return;u.lastTs||=e;let t=Math.min(.05,(e-u.lastTs)/1e3);u.lastTs=e;let n=T.classList.contains(`is-visible`);if(!u.paused&&!n){let e=q(),n=o[u.speed]/Math.max(e,1);if(u.arcPos+=u.direction*n*t,u.elapsed+=t,!u.reversedOnce&&u.elapsed>=u.duration/2&&(u.reversedOnce=!0,u.direction=-1,U(`Changez de sens`,`Continuez à suivre le point dans l’autre direction.`)),u.elapsed>=u.duration){Z();return}H()}J(),A=requestAnimationFrame(Y)}async function X(){u.running=!0,u.paused=!1,u.direction=1,u.elapsed=0,u.arcPos=0,u.lastTs=0,u.reversedOnce=!1,H(),z(`exercise`),await d.start(),window.matchMedia(`(hover: hover) and (pointer: fine)`).matches&&await I(),K(),J(),U(`Suivez le point`,`Tête immobile, regard souple.`,1800),await W(),cancelAnimationFrame(A),A=requestAnimationFrame(Y)}async function Z(){u.running=!1,cancelAnimationFrame(A),await d.stop(),await G(),await L(),U(`Bravo`,`Exercice terminé. Vous pouvez recommencer.`,2e3),window.setTimeout(()=>{z(`intro`)},1600)}async function Q(){u.running=!1,cancelAnimationFrame(A),await d.stop(),await G(),await L(),z(`intro`)}function te(){u.direction*=-1,H(),U(`Sens inversé`,u.direction>0?`Vers la droite.`:`Vers la gauche.`,1200)}function $(){u.paused=!u.paused,u.lastTs=0,H(),u.paused?(d.pause(),U(`Pause`,`Reprenez quand vous êtes prêt.`,1200)):(d.resume(),b.classList.remove(`is-visible`))}function ne(){u.soundEnabled=!u.soundEnabled,d.setEnabled(u.soundEnabled),w.textContent=u.soundEnabled?`Ondes alpha`:`Coupée`,l.querySelectorAll(`[data-sound]`).forEach(e=>{let t=e.getAttribute(`data-sound`)===`on`;e.classList.toggle(`is-selected`,t===u.soundEnabled)}),H(),u.running&&u.soundEnabled&&!u.paused&&d.start()}l.querySelectorAll(`[data-duration]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=Number(e.dataset.duration);u.duration=t,S.textContent=c[t],l.querySelectorAll(`[data-duration]`).forEach(t=>{t.classList.toggle(`is-selected`,t===e)})})}),l.querySelectorAll(`[data-speed]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=e.dataset.speed;u.speed=t,C.textContent=s[t],l.querySelectorAll(`[data-speed]`).forEach(t=>{t.classList.toggle(`is-selected`,t===e)})})}),l.querySelectorAll(`[data-sound]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=e.dataset.sound===`on`;u.soundEnabled=t,d.setEnabled(t),w.textContent=t?`Ondes alpha`:`Coupée`,l.querySelectorAll(`[data-sound]`).forEach(t=>{t.classList.toggle(`is-selected`,t===e)})})}),l.querySelector(`[data-action="start"]`).addEventListener(`click`,()=>{X()}),l.querySelector(`[data-action="stop"]`).addEventListener(`click`,()=>{Q()}),l.querySelector(`[data-action="reverse"]`).addEventListener(`click`,te),l.querySelector(`[data-action="toggle-sound"]`).addEventListener(`click`,ne),E.addEventListener(`click`,()=>{R()}),y.addEventListener(`click`,$),h.addEventListener(`pointerdown`,()=>{u.running&&$()}),window.addEventListener(`resize`,()=>{m.classList.contains(`is-active`)&&(K(),J()),B()}),document.addEventListener(`fullscreenchange`,()=>{F(),m.classList.contains(`is-active`)&&(K(),J())}),window.addEventListener(`orientationchange`,()=>{window.setTimeout(()=>{B(),m.classList.contains(`is-active`)&&(K(),J())},120)}),document.addEventListener(`visibilitychange`,()=>{document.visibilityState===`visible`&&u.running&&!u.paused&&W()}),F();