const vapeDevice = document.querySelector('.vape-device');
const indicator = document.querySelector('.indicator-fill');
const canvas = document.getElementById('smokeCanvas');
const stage = document.getElementById('stage');
const body = document.body;
const mainScreen = document.getElementById('mainScreen');
const shopScreen = document.getElementById('shopScreen');
const shopBtn = document.getElementById('shopBtn');
const backBtn = document.getElementById('backBtn');
const selectBtn = document.getElementById('selectBtn');
const carousel = document.getElementById('carousel');
const carouselContainer = document.querySelector('.carousel-container');
const carouselDots = document.getElementById('carouselDots');

const ctx = canvas.getContext('2d', { 
  alpha: true,
  willReadFrequently: false
});

// Данные вейпов
const vapes = [
  { name: 'Мятный Фриз', desc: 'Освежающая мята', color1: '#4facfe', color2: '#00f2fe' },
  { name: 'Тропик Микс', desc: 'Фруктовый взрыв', color1: '#fa709a', color2: '#fee140' },
  { name: 'Ягодный Смузи', desc: 'Сладкие ягоды', color1: '#a8edea', color2: '#fed6e3' },
  { name: 'Дыня Айс', desc: 'Холодная дыня', color1: '#c2e9fb', color2: '#a1c4fd' },
  { name: 'Виноград', desc: 'Сочный виноград', color1: '#f093fb', color2: '#f5576c' },
];

let selectedVapeIndex = 0;
let currentColors = vapes[0];

// Настройка canvas
function setupCanvas() {
  let dpr = window.devicePixelRatio || 1;
  if (dpr > 2) dpr = 2;
  
  canvas.width = window.innerWidth * dpr;
  canvas.height = window.innerHeight * dpr;
  canvas.style.width = window.innerWidth + 'px';
  canvas.style.height = window.innerHeight + 'px';
  ctx.scale(dpr, dpr);
}

setupCanvas();
window.addEventListener('resize', setupCanvas);

let holding = false;
let level = 0;
const grow = 0.008;
const maxParticles = 280;
const particles = [];

function renderIndicator() {
  indicator.style.height = (level * 100) + '%';
}

function updateBackground() {
  const darkness = level * 0.55;
  const r1 = Math.floor(245 - (245 - 125) * darkness);
  const g1 = Math.floor(247 - (247 - 135) * darkness);
  const b1 = Math.floor(250 - (250 - 145) * darkness);
  
  const r2 = Math.floor(227 - (227 - 105) * darkness);
  const g2 = Math.floor(232 - (232 - 115) * darkness);
  const b2 = Math.floor(239 - (239 - 125) * darkness);
  
  mainScreen.style.background = `linear-gradient(135deg, rgb(${r1},${g1},${b1}) 0%, rgb(${r2},${g2},${b2}) 100%)`;
}

function tick() {
  if (!holding) return;
  level = Math.min(1, level + grow);
  renderIndicator();
  updateBackground();
  requestAnimationFrame(tick);
}

class SmokeParticle {
  constructor(x, y, targetX, targetY, life, size, densityFactor) {
    this.startX = x;
    this.startY = y;
    this.x = x;
    this.y = y;
    this.targetX = targetX;
    this.targetY = targetY;
    this.size = size;
    this.life = life;
    this.maxLife = life;
    this.densityFactor = densityFactor;
    this.rotation = Math.random() * Math.PI * 2;
    this.rotationSpeed = (Math.random() - 0.5) * 0.012;
    this.turbulence = Math.random() * 0.3;
  }

  update() {
    this.life -= 1.2;
    const progress = 1 - (this.life / this.maxLife);
    
    const eased = 1 - Math.pow(1 - progress, 2.2);
    this.x = this.startX + (this.targetX - this.startX) * eased;
    this.y = this.startY + (this.targetY - this.startY) * eased;
    
    this.x += Math.sin(progress * Math.PI * 4 + this.turbulence * 10) * 1.2;
    
    this.rotation += this.rotationSpeed;
    this.size += 0.15 * (1 + progress * 0.5);
  }

  draw() {
    const progress = 1 - (this.life / this.maxLife);
    
    let opacity;
    if (progress < 0.08) {
      opacity = (progress / 0.08) * 0.38 * this.densityFactor;
    } else if (progress < 0.75) {
      opacity = 0.38 * this.densityFactor;
    } else {
      opacity = ((1 - progress) / 0.25) * 0.38 * this.densityFactor;
    }
    
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.rotation);
    
    const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, this.size);
    
    gradient.addColorStop(0, `rgba(195, 195, 195, ${opacity * 0.95})`);
    gradient.addColorStop(0.28, `rgba(182, 182, 182, ${opacity * 0.72})`);
    gradient.addColorStop(0.52, `rgba(172, 172, 172, ${opacity * 0.45})`);
    gradient.addColorStop(0.72, `rgba(165, 165, 165, ${opacity * 0.22})`);
    gradient.addColorStop(0.88, `rgba(160, 160, 160, ${opacity * 0.08})`);
    gradient.addColorStop(1, `rgba(155, 155, 155, 0)`);
    
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(0, 0, this.size, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.restore();
  }

  isDead() {
    return this.life <= 0;
  }
}

let lastTime = 0;
const targetFPS = 60;
const frameInterval = 1000 / targetFPS;

function animateSmoke(currentTime) {
  requestAnimationFrame(animateSmoke);
  
  const deltaTime = currentTime - lastTime;
  if (deltaTime < frameInterval - 1) return;
  lastTime = currentTime;
  
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  
  for (let i = particles.length - 1; i >= 0; i--) {
    particles[i].update();
    
    if (particles[i].isDead()) {
      particles.splice(i, 1);
    }
  }
  
  for (let i = 0; i < particles.length; i++) {
    particles[i].draw();
  }
}

function release() {
  const count = Math.max(28, Math.floor(level * maxParticles));
  const centerX = window.innerWidth / 2;
  
  stage.classList.remove('shaking');
  
  for (let i = 0; i < count; i++) {
    setTimeout(() => {
      const startSpread = 25 + 55 * level;
      const startX = centerX + (Math.random() - 0.5) * startSpread;
      const startY = -window.innerHeight * 0.08;
      
      const coneWidth = 0.4 + 1.6 * level;
      const endSpread = window.innerWidth * coneWidth;
      const targetX = centerX + (Math.random() - 0.5) * endSpread;
      const targetY = window.innerHeight * (0.72 + Math.random() * 0.18);
      
      const life = 120 + Math.random() * 140;
      const size = 26 + Math.random() * 40;
      const densityFactor = 0.6 + level * 0.5;
      
      particles.push(new SmokeParticle(
        startX, startY, targetX, targetY, life, size, densityFactor
      ));
    }, (i / count) * 380 + Math.random() * 120);
  }
  
  const id = setInterval(() => {
    level = Math.max(0, level - 0.05);
    renderIndicator();
    updateBackground();
    if (level <= 0) clearInterval(id);
  }, 30);
}

function onDown(e) {
  e.preventDefault();
  holding = true;
  stage.classList.add('shaking');
  requestAnimationFrame(tick);
}

function onUp() {
  if (!holding) return;
  holding = false;
  release();
}

function onCancel() {
  holding = false;
  stage.classList.remove('shaking');
}

vapeDevice.addEventListener('pointerdown', onDown, { passive: false });
vapeDevice.addEventListener('pointerup', onUp);
vapeDevice.addEventListener('pointerleave', onUp);
vapeDevice.addEventListener('pointercancel', onCancel);

// === МАГАЗИН С СВАЙПОМ И DRAG ===
let isDragging = false;
let startX = 0;
let currentTranslate = 0;
let prevTranslate = 0;
let animationID = 0;

function renderVapeCards() {
  carousel.innerHTML = '';
  vapes.forEach((vape, index) => {
    const card = document.createElement('div');
    card.className = 'vape-card';
    if (index === selectedVapeIndex) card.classList.add('selected');
    card.style.setProperty('--card-color-1', vape.color1);
    card.style.setProperty('--card-color-2', vape.color2);
    
    card.innerHTML = `
      <div class="vape-preview"></div>
      <div class="vape-info">
        <div class="vape-name">${vape.name}</div>
        <div class="vape-desc">${vape.desc}</div>
      </div>
    `;
    
    card.addEventListener('click', (e) => {
      if (!isDragging) {
        selectedVapeIndex = index;
        renderVapeCards();
        renderDots();
        scrollToSelected();
      }
    });
    
    carousel.appendChild(card);
  });
}

function renderDots() {
  carouselDots.innerHTML = '';
  vapes.forEach((_, index) => {
    const dot = document.createElement('div');
    dot.className = 'dot';
    if (index === selectedVapeIndex) dot.classList.add('active');
    dot.addEventListener('click', () => {
      selectedVapeIndex = index;
      renderVapeCards();
      renderDots();
      scrollToSelected();
    });
    carouselDots.appendChild(dot);
  });
}

function scrollToSelected() {
  const cardWidth = 300; // 280px + 20px gap
  currentTranslate = -selectedVapeIndex * cardWidth;
  prevTranslate = currentTranslate;
  setSliderPosition();
}

function setSliderPosition() {
  carousel.style.transform = `translateX(${currentTranslate}px)`;
}

function getPositionX(event) {
  return event.type.includes('mouse') ? event.pageX : event.touches[0].clientX;
}

function touchStart(index) {
  return function(event) {
    isDragging = true;
    startX = getPositionX(event);
    animationID = requestAnimationFrame(animation);
    carousel.classList.add('dragging');
  }
}

function touchMove(event) {
  if (isDragging) {
    const currentPosition = getPositionX(event);
    currentTranslate = prevTranslate + currentPosition - startX;
  }
}

function touchEnd() {
  isDragging = false;
  cancelAnimationFrame(animationID);
  carousel.classList.remove('dragging');
  
  const movedBy = currentTranslate - prevTranslate;
  
  // Определяем новый индекс
  if (movedBy < -50 && selectedVapeIndex < vapes.length - 1) {
    selectedVapeIndex += 1;
  }
  
  if (movedBy > 50 && selectedVapeIndex > 0) {
    selectedVapeIndex -= 1;
  }
  
  renderVapeCards();
  renderDots();
  scrollToSelected();
}

function animation() {
  setSliderPosition();
  if (isDragging) requestAnimationFrame(animation);
}

// События для свайпа/драга
carouselContainer.addEventListener('mousedown', touchStart());
carouselContainer.addEventListener('touchstart', touchStart());

carouselContainer.addEventListener('mousemove', touchMove);
carouselContainer.addEventListener('touchmove', touchMove);

carouselContainer.addEventListener('mouseup', touchEnd);
carouselContainer.addEventListener('touchend', touchEnd);

carouselContainer.addEventListener('mouseleave', () => {
  if (isDragging) touchEnd();
});

// Предотвращаем случайное перетаскивание изображений
carousel.addEventListener('dragstart', (e) => e.preventDefault());

shopBtn.addEventListener('click', () => {
  mainScreen.classList.remove('active');
  shopScreen.classList.add('active');
  renderVapeCards();
  renderDots();
  scrollToSelected();
});

backBtn.addEventListener('click', () => {
  shopScreen.classList.remove('active');
  mainScreen.classList.add('active');
});

selectBtn.addEventListener('click', () => {
  currentColors = vapes[selectedVapeIndex];
  shopScreen.classList.remove('active');
  mainScreen.classList.add('active');
  
  const unified = document.querySelector('.vape-unified');
  unified.style.background = `linear-gradient(180deg, ${currentColors.color1} 0%, ${currentColors.color2} 100%)`;
});

renderIndicator();
animateSmoke(0);
