const firebaseConfig = {
  apiKey: "본인의_API_KEY",
  authDomain: "프로젝트ID.firebaseapp.com",
  databaseURL: "https://프로젝트ID-default-rtdb.firebaseio.com",
  projectId: "프로젝트ID",
  storageBucket: "프로젝트ID.appspot.com",
  messagingSenderId: "번호",
  appId: "앱ID"
};

if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}
const db = firebase.database();

let hearts = [];
let lastClicks = null;
let sliderValue = 50; // 0~100 기본값
let sliderReady = false;

function setup() {
  createCanvas(windowWidth, windowHeight);
}

function draw() {
  background(77, 246, 173);

  for (let i = hearts.length - 1; i >= 0; i--) {
    let h = hearts[i];

    h.y -= h.speed;
    h.x += sin(frameCount * 0.08 + h.offset) * 0.7;
    h.size += 0.1;
    h.alpha -= 2;

    push();
    translate(h.x, h.y);
    rotate(h.angle);

    textAlign(CENTER, CENTER);
    textSize(h.size);
    fill(255, 67, 105, h.alpha);
    noStroke();

    text("♥", 0, 0);

    pop();

    if (h.alpha <= 0) {
      hearts.splice(i, 1);
    }
  }
}

// 버튼 1번 클릭 시 하트 여러 개 생성
function spawnHearts(count = 12) {
  // 슬라이더 값(0~100)에 따라 하트 기본 크기 조절 (예: 45 ~ 110)
  let baseSize = map(sliderValue, 0, 100, 45, 110);

  for (let i = 0; i < count; i++) {
    hearts.push({
      x: random(width * 0.2, width * 0.8),
      y: random(height * 0.4, height * 0.85),
      size: baseSize + random(-15, 20),
      speed: random(1.5, 4),
      alpha: 255,
      offset: random(TWO_PI),
      angle: random(-0.25, 0.25)
    });
  }
}

function mouseMoved() {
  hearts.push({
    x: mouseX,
    y: mouseY,
    size: random(60, 90),
    speed: random(1, 3),
    alpha: 255,
    offset: random(TWO_PI),
    angle: random(-0.2, 0.2)
  });
}

function mousePressed() {
  // 단독 테스트용: 화면 클릭 시에도 하트 생성
  spawnHearts(10);
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}

// 1) 교안 버튼 클릭 신호 수신 → 하트 생성
db.ref("flower/clicks").on("value", (snap) => {
  const clicks = snap.val();
  if (clicks === null) return;

  if (lastClicks !== null && clicks > lastClicks) {
    // 여러 번 빠르게 눌렸을 때 차이만큼 반영하되 최대 30개로 제한
    let diff = constrain(clicks - lastClicks, 1, 5);
    spawnHearts(12 * diff);
  }
  lastClicks = clicks;
});

// 2) 교안 슬라이더 값 수신 → 하트 크기/분출량에 반영
db.ref("flower/slider").on("value", (snap) => {
  if (snap.val() !== null) {
    sliderValue = snap.val();
    if (sliderReady) {
      // 슬라이더를 움직일 때도 하트가 살짝 나오게 하려면 아래 줄 유지
      spawnHearts(3);
    }
  }
  sliderReady = true;
});