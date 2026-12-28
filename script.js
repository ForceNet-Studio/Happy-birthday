(() => {
  const fireCanvas = document.getElementById("fireworks");
  const snowCanvas = document.getElementById("snow");
  const fireCtx = fireCanvas.getContext("2d");
  const snowCtx = snowCanvas.getContext("2d");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function resizeCanvas(canvas, ctx) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(innerWidth * dpr);
    canvas.height = Math.floor(innerHeight * dpr);
    canvas.style.width = innerWidth + "px";
    canvas.style.height = innerHeight + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function resize() {
    resizeCanvas(fireCanvas, fireCtx);
    resizeCanvas(snowCanvas, snowCtx);
  }
  addEventListener("resize", resize);
  resize();

  // Fireworks
  const rockets = [];
  const particles = [];
  class Rocket {
    constructor() {
      this.x = Math.random() * innerWidth;
      this.y = innerHeight + 5;
      this.targetY = 60 + Math.random() * innerHeight * .55;
      this.speed = 5 + Math.random() * 3;
      this.color = `hsl(${Math.random() * 360},100%,68%)`;
    }
    update() {
      this.y -= this.speed;
      if (this.y <= this.targetY) {
        const count = 55 + Math.floor(Math.random() * 55);
        for (let i = 0; i < count; i++) {
          const angle = Math.PI * 2 * i / count;
          const velocity = 1 + Math.random() * 4.5;
          particles.push({
            x:this.x, y:this.y,
            vx:Math.cos(angle)*velocity, vy:Math.sin(angle)*velocity,
            life:1, decay:.008+Math.random()*.012,
            color:this.color, size:1+Math.random()*2.2
          });
        }
        return true;
      }
      fireCtx.fillStyle = this.color;
      fireCtx.beginPath();
      fireCtx.arc(this.x,this.y,2.5,0,Math.PI*2);
      fireCtx.fill();
      return false;
    }
  }
  function animateFireworks() {
    fireCtx.clearRect(0,0,innerWidth,innerHeight);
    if (!reduceMotion && Math.random() < .055) rockets.push(new Rocket());
    for (let i=rockets.length-1;i>=0;i--) if (rockets[i].update()) rockets.splice(i,1);
    for (let i=particles.length-1;i>=0;i--) {
      const p=particles[i];
      p.x+=p.vx; p.y+=p.vy; p.vx*=.985; p.vy=p.vy*.985+.025; p.life-=p.decay;
      fireCtx.globalAlpha=Math.max(0,p.life);
      fireCtx.fillStyle=p.color; fireCtx.beginPath(); fireCtx.arc(p.x,p.y,p.size,0,Math.PI*2); fireCtx.fill();
      if(p.life<=0) particles.splice(i,1);
    }
    fireCtx.globalAlpha=1;
    requestAnimationFrame(animateFireworks);
  }
  animateFireworks();

  // Snow is drawn only on the page background, never over the video/player.
  let flakes=[];
  function makeFlake(randomY=false) {
    return {x:Math.random()*innerWidth,y:randomY?Math.random()*innerHeight:-10,
      size:.7+Math.random()*2.5,speed:.5+Math.random()*1.7,
      wind:Math.random()*.7-.35,opacity:.3+Math.random()*.7};
  }
  function resetSnow() { flakes=Array.from({length:150},()=>makeFlake(true)); }
  resetSnow();
  function animateSnow() {
    snowCtx.clearRect(0,0,innerWidth,innerHeight);
    for(let i=0;i<flakes.length;i++){
      const f=flakes[i]; f.y+=f.speed; f.x+=f.wind+Math.sin(f.y/40)*.3;
      snowCtx.globalAlpha=f.opacity; snowCtx.fillStyle="#fff";
      snowCtx.beginPath(); snowCtx.arc(f.x,f.y,f.size,0,Math.PI*2); snowCtx.fill();
      if(f.y>innerHeight+10) flakes[i]=makeFlake();
      if(f.x<-10) f.x=innerWidth+10;
      if(f.x>innerWidth+10) f.x=-10;
    }
    snowCtx.globalAlpha=1;
    requestAnimationFrame(animateSnow);
  }
  animateSnow();
  addEventListener("resize",resetSnow);

  // Single-video page: the MP4 source is declared in HTML.
  // Load it after the video screen becomes visible for better mobile-browser compatibility.
  const intro = document.getElementById("intro");
  const videoScreen = document.getElementById("video-screen");
  const title = document.getElementById("main-title");
  const greeting = document.getElementById("greeting");
  const player = document.getElementById("player");

  player.preload = "auto";

  player.addEventListener("loadedmetadata", () => {
    console.info("Метаданные видео загружены:", player.duration);
  });

  player.addEventListener("canplay", () => {
    console.info("Видео готово к воспроизведению");
  });

  player.addEventListener("error", () => {
    const error = player.error;
    console.error("Ошибка видео:", error ? {
      code: error.code,
      message: error.message
    } : "Неизвестная ошибка");
  });

  function showVideo() {
    intro.classList.remove("active");
    videoScreen.classList.add("active");

    // Start/restart the request only after the player is revealed.
    window.setTimeout(() => {
      player.load();
    }, 250);
  }

  if (reduceMotion) {
    showVideo();
  } else {
    setTimeout(() => { title.style.opacity = "0"; }, 4500);
    setTimeout(() => { greeting.classList.add("show"); }, 5200);
    setTimeout(() => { greeting.classList.remove("show"); }, 10500);
    setTimeout(showVideo, 13000);
  }
})();
