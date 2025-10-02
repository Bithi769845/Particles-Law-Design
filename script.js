var canvas = document.querySelector("#scene"),
  ctx = canvas.getContext("2d"),
  particles = [],           // text particles
  backgroundParticles = [], // floating background particles
  amount = 0,
  mouse = {x:0,y:0},
  radius = 1;

//var colors = ["#2E3094","#E0E1F8", "#9A9CE0","#4B4FC0", "#2E3094"];
//var colors = ["#63BCE6","#E1F6FB", "#A6E2F2","#2E9DC7", "#176B87"];
//var colors = ["#BD1B88","#FAD7EB", "#F078B9","#8C1566", "#5A0E44"];
var colors = ["#213E9C","#D8E0FA", "#7C92E0","#3d7ac0", "#142865"];

// Fixed text (2 line)
var lines = ["Law Journal", "& Policy"];

var ww = canvas.width = window.innerWidth;
var wh = canvas.height = window.innerHeight;

/* =========================
   Particle for main text
   ========================= */
function Particle(x,y){
  this.x =  Math.random()*ww;
  this.y =  Math.random()*wh;
  this.dest = { x : x, y: y };
  this.r =  Math.random()*5 + 2;
  this.vx = (Math.random()-0.5)*20;
  this.vy = (Math.random()-0.5)*20;
  this.accX = 0;
  this.accY = 0;
  this.friction = Math.random()*0.05 + 0.94;
  this.color = colors[Math.floor(Math.random()*colors.length)];
}

Particle.prototype.render = function() {
  this.accX = (this.dest.x - this.x)/1000;
  this.accY = (this.dest.y - this.y)/1000;
  this.vx += this.accX;
  this.vy += this.accY;
  this.vx *= this.friction;
  this.vy *= this.friction;

  this.x += this.vx;
  this.y +=  this.vy;

  ctx.fillStyle = this.color;
  ctx.beginPath();
  ctx.arc(this.x, this.y, this.r, Math.PI * 2, false);
  ctx.fill();

  var a = this.x - mouse.x;
  var b = this.y - mouse.y;
  var distance = Math.sqrt(a*a + b*b);
  if(distance < (radius*70)){
    this.accX = (this.x - mouse.x)/100;
    this.accY = (this.y - mouse.y)/100;
    this.vx += this.accX;
    this.vy += this.accY;
  }
};

/* =========================
   Background Floating Particles
   ========================= */
function BackgroundParticle() {
  this.x = Math.random() * ww;
  this.y = Math.random() * wh;
  this.r = Math.random() * 3 + 1;
  this.vx = (Math.random() - 0.5) * 0.5;
  this.vy = (Math.random() - 0.5) * 0.5;
  this.color = "rgba(46,48,148,0.2)"; // হালকা নীল আভা
}

BackgroundParticle.prototype.render = function() {
  this.x += this.vx;
  this.y += this.vy;

  if(this.x < 0 || this.x > ww) this.vx *= -1;
  if(this.y < 0 || this.y > wh) this.vy *= -1;

  ctx.beginPath();
  ctx.fillStyle = this.color;
  ctx.arc(this.x, this.y, this.r, Math.PI*2, false);
  ctx.fill();
};

/* =========================
   Scene Initialization
   ========================= */
function initScene(){
  ww = canvas.width = window.innerWidth;
  wh = canvas.height = window.innerHeight;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.font = "bold "+(ww/6)+"px sans-serif";
  ctx.textAlign = "center";

  // প্রতিটা লাইনের vertical gap
  var lineHeight = ww/12 * 2;

  // টেক্সট আঁকা (temporary for pixel data)
  lines.forEach((line, i) => {
    ctx.fillText(line, ww/2, wh/2 + (i - (lines.length-1)/2) * lineHeight);
  });

  var data  = ctx.getImageData(0, 0, ww, wh).data;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.globalCompositeOperation = "screen";

  particles = [];
  for(var i=0;i<ww;i+=Math.round(ww/150)){
    for(var j=0;j<wh;j+=Math.round(ww/150)){
      if(data[((i + j*ww)*4) + 3] > 150){
        particles.push(new Particle(i,j));
      }
    }
  }
  amount = particles.length;

  // background particles init
  backgroundParticles = [];
  for (var k = 0; k < 150; k++) {
    backgroundParticles.push(new BackgroundParticle());
  }
}

/* =========================
   Mouse / Touch events
   ========================= */
function onMouseMove(e){
  mouse.x = e.clientX;
  mouse.y = e.clientY;
}
function onTouchMove(e){
  if(e.touches.length > 0 ){
    mouse.x = e.touches[0].clientX;
    mouse.y = e.touches[0].clientY;
  }
}
function onTouchEnd(e){
  mouse.x = -9999;
  mouse.y = -9999;
}
function onMouseClick(){
  radius++;
  if(radius === 5){
    radius = 0;
  }
}

/* =========================
   Render loop
   ========================= */
function render() {
  requestAnimationFrame(render);
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Draw floating background
  for (var i = 0; i < backgroundParticles.length; i++) {
    backgroundParticles[i].render();
  }

  // Draw main text particles
  for (var j = 0; j < amount; j++) {
    particles[j].render();
  }
};

/* =========================
   Event listeners
   ========================= */
window.addEventListener("resize", initScene);
window.addEventListener("mousemove", onMouseMove);
window.addEventListener("touchmove", onTouchMove);
window.addEventListener("click", onMouseClick);
window.addEventListener("touchend", onTouchEnd);

/* =========================
   Run
   ========================= */
initScene();
requestAnimationFrame(render);
