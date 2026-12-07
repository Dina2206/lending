
'use strict';

(() => {
  const ocean = document.getElementById('oceanFill');

  if (!ocean || ocean.dataset.scrollOceanReady === 'true') return;
  ocean.dataset.scrollOceanReady = 'true';

  // Основной слой воды
  ocean.innerHTML = `
    <div class="ocean-depth"></div>
    <div class="ocean-light ocean-light-one"></div>
    <div class="ocean-light ocean-light-two"></div>
    <div class="ocean-caustics"></div>
    <div class="ocean-bubbles"></div>
    <div class="ocean-particles"></div>
    <svg class="ocean-wave" preserveAspectRatio="none">
      <path class="ocean-wave-path"></path>
    </svg>
  `;

  ocean.style.cssText = `
    position: fixed;
    left: 0;
    bottom: 0;
    top: auto;
    width: 100%;
    height: 8vh;
    z-index: 0;
    overflow: visible;
    pointer-events: none;
    background:
      radial-gradient(ellipse at 18% 25%, rgba(35,198,208,.32), transparent 48%),
      radial-gradient(ellipse at 80% 60%, rgba(76,80,190,.25), transparent 50%),
      linear-gradient(180deg, #07516a 0%, #06344f 45%, #031329 100%);
    will-change: height;
    transition: none;
  `;

  // Контент страницы должен оставаться над водой.
  document.querySelectorAll(
    'header, main, footer, .hero, .about, .services, .projects, .contact'
  ).forEach((element) => {
    element.style.position = 'relative';
    element.style.zIndex = '2';
  });

  const style = document.createElement('style');

  style.textContent = `
    #oceanFill .ocean-depth {
      position: absolute;
      inset: 0;
      background:
        radial-gradient(ellipse at 50% 20%, rgba(69,244,228,.18), transparent 48%),
        linear-gradient(180deg, rgba(27,183,197,.12), transparent 55%, rgba(1,8,35,.48));
      animation: deepWaterPulse 9s ease-in-out infinite alternate;
    }

    #oceanFill .ocean-light {
      position: absolute;
      width: 75vw;
      height: 65vh;
      border-radius: 50%;
      filter: blur(65px);
      opacity: .3;
      mix-blend-mode: screen;
    }

    #oceanFill .ocean-light-one {
      top: -25%;
      left: -20%;
      background: rgba(57,245,226,.42);
      animation: deepLightOne 18s ease-in-out infinite alternate;
    }

    #oceanFill .ocean-light-two {
      right: -25%;
      bottom: -25%;
      background: rgba(118,92,255,.4);
      animation: deepLightTwo 22s ease-in-out infinite alternate;
    }

    #oceanFill .ocean-caustics {
      position: absolute;
      inset: -35%;
      opacity: .28;
      background:
        repeating-radial-gradient(
          ellipse at 45% 45%,
          transparent 0 28px,
          rgba(126,255,242,.17) 31px,
          transparent 37px 70px
        );
      filter: blur(8px);
      mix-blend-mode: screen;
      animation: deepCaustics 18s ease-in-out infinite alternate;
    }

    #oceanFill .ocean-wave {
      position: absolute;
      top: -38px;
      left: 0;
      width: 100%;
      height: 65px;
      overflow: visible;
      filter: drop-shadow(0 0 12px rgba(104,255,240,.42));
    }

    #oceanFill .ocean-wave-path {
      fill: rgba(81,225,222,.25);
      stroke: rgba(160,255,247,.72);
      stroke-width: 1.8;
      vector-effect: non-scaling-stroke;
    }

    #oceanFill .ocean-bubbles,
    #oceanFill .ocean-particles {
      position: absolute;
      inset: 0;
      overflow: hidden;
    }

    #oceanFill .ocean-bubble {
      position: absolute;
      bottom: -25px;
      border: 1px solid rgba(178,255,249,.7);
      border-radius: 50%;
      background: radial-gradient(
        circle at 28% 25%,
        rgba(255,255,255,.9),
        rgba(111,255,242,.12) 45%,
        transparent 75%
      );
      box-shadow: 0 0 12px rgba(87,255,238,.22);
      animation: deepBubbleRise var(--duration) linear var(--delay) infinite;
    }

    #oceanFill .ocean-particle {
      position: absolute;
      width: 3px;
      height: 3px;
      border-radius: 50%;
      background: rgba(167,255,246,.9);
      box-shadow: 0 0 11px rgba(100,255,238,.85);
      animation: deepParticleFloat var(--duration) ease-in-out infinite alternate;
    }

    @keyframes deepWaterPulse {
      from { opacity: .65; }
      to { opacity: 1; }
    }

    @keyframes deepLightOne {
      from { transform: translate(-4%,0) rotate(-12deg); }
      to { transform: translate(22%,18%) rotate(18deg); }
    }

    @keyframes deepLightTwo {
      from { transform: translate(8%,-8%) scale(.9); }
      to { transform: translate(-20%,12%) scale(1.2); }
    }

    @keyframes deepCaustics {
      from { transform: translate(-5%,-3%) rotate(-9deg); }
      to { transform: translate(7%,6%) rotate(11deg); }
    }

    @keyframes deepBubbleRise {
      0% { transform: translate3d(0,0,0) scale(.6); opacity: 0; }
      12% { opacity: .8; }
      50% { transform: translate3d(25px,-45vh,0) scale(1); }
      100% { transform: translate3d(-20px,-105vh,0) scale(.55); opacity: 0; }
    }

    @keyframes deepParticleFloat {
      from { transform: translate3d(-15px,15px,0); }
      to { transform: translate3d(25px,-35px,0); }
    }

    @media (prefers-reduced-motion: reduce) {
      #oceanFill * {
        animation: none !important;
      }
    }
  `;

  document.head.appendChild(style);

  const bubbleLayer = ocean.querySelector('.ocean-bubbles');
  const particleLayer = ocean.querySelector('.ocean-particles');
  const wavePath = ocean.querySelector('.ocean-wave-path');

  // Пузырьки
  for (let i = 0; i < 45; i++) {
    const bubble = document.createElement('span');
    const size = 4 + Math.random() * 12;

    bubble.className = 'ocean-bubble';
    bubble.style.left = `${Math.random() * 100}%`;
    bubble.style.width = `${size}px`;
    bubble.style.height = `${size}px`;
    bubble.style.setProperty('--duration', `${8 + Math.random() * 12}s`);
    bubble.style.setProperty('--delay', `${-Math.random() * 18}s`);

    bubbleLayer.appendChild(bubble);
  }

  // Светящиеся частицы
  for (let i = 0; i < 75; i++) {
    const particle = document.createElement('span');

    particle.className = 'ocean-particle';
    particle.style.left = `${Math.random() * 100}%`;
    particle.style.top = `${Math.random() * 100}%`;
    particle.style.opacity = `${0.2 + Math.random() * 0.7}`;
    particle.style.setProperty('--duration', `${3 + Math.random() * 7}s`);

    particleLayer.appendChild(particle);
  }

  let targetProgress = 0;
  let currentProgress = 0;
  let waveTime = 0;
  let lastTime = 0;

  function readScroll() {
    const maxScroll = Math.max(
      document.documentElement.scrollHeight - window.innerHeight,
      1
    );

    targetProgress = Math.max(
      0,
      Math.min(1, window.scrollY / maxScroll)
    );
  }

  function updateWave(width) {
    const segments = 36;
    const points = [];

    for (let i = 0; i <= segments; i++) {
      const x = (i / segments) * width;

      const waveA = Math.sin(i * 0.42 + waveTime * 1.3) * 9;
      const waveB = Math.sin(i * 0.19 - waveTime * 0.8) * 6;
      const waveC = Math.sin(i * 0.73 + waveTime * 0.55) * 3;

      const y = 31 + waveA + waveB + waveC;

      points.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }

    let path = `M 0,65 L ${points[0]}`;

    for (let i = 1; i < points.length; i++) {
      path += ` L ${points[i]}`;
    }

    path += ` L ${width},65 Z`;

    wavePath.setAttribute('d', path);
  }

  function animate(time) {
    requestAnimationFrame(animate);

    const delta = lastTime
      ? Math.min((time - lastTime) / 1000, 0.05)
      : 0;

    lastTime = time;
    waveTime += delta;

    // Плавное движение к уровню, соответствующему прокрутке
    currentProgress +=
      (targetProgress - currentProgress) *
      Math.min(1, delta * 3.5);

    // От 8% до 94% высоты окна
    const height = 8 + currentProgress * 86;

    ocean.style.height = `${height}vh`;

    const width = Math.max(window.innerWidth, 1);
    ocean.querySelector('.ocean-wave').setAttribute('viewBox', `0 0 ${width} 65`);

    updateWave(width);
  }

  window.addEventListener('scroll', readScroll, { passive: true });
  window.addEventListener('resize', readScroll);

  readScroll();
  requestAnimationFrame(animate);

  console.log('DEEP: scroll ocean initialized');
})();
