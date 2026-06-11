const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

let bird, pipes, score, displayScore, gameOver, gameStarted;
let birdImg = new Image();
birdImg.src = "bird.png"; // kuş görselini proje klasörüne koyabilirsin

function resetGame() {
  bird = { 
    x: 50, 
    y: 150, 
    radius: 15,
    gravity: 0.6,
    lift: -8,
    velocity: 0 
  };
  pipes = [];
  score = 0;
  displayScore = 0;
  gameOver = false;
  gameStarted = false; // oyun başta başlamamış olacak
}

document.addEventListener("keydown", function(e) {
  if (e.code === "Space") {
    if (!gameStarted) {
      gameStarted = true; // oyunu başlat
    } else if (gameOver) {
      resetGame(); // oyun bittiyse yeniden başlat
    } else {
      bird.velocity = bird.lift; // normal zıplama
    }
  }
});

function createPipe() {
  let gap = 120;
  let topHeight = Math.floor(Math.random() * (canvas.height - gap - 100)) + 50;
  let bottomY = topHeight + gap;
  pipes.push({
    x: canvas.width,
    topHeight: topHeight,
    bottomY: bottomY,
    width: 50,
    passed: false
  });
}

function checkCollision(pipe) {
  if (
    bird.x + bird.radius > pipe.x &&
    bird.x - bird.radius < pipe.x + pipe.width &&
    (bird.y - bird.radius < pipe.topHeight || bird.y + bird.radius > pipe.bottomY)
  ) {
    gameOver = true;
  }
  if (bird.y + bird.radius > canvas.height || bird.y - bird.radius < 0) {
    gameOver = true;
  }
}

function update() {
  if (!gameStarted || gameOver) return;

  bird.velocity += bird.gravity;
  bird.y += bird.velocity;

  pipes.forEach(pipe => {
    pipe.x -= 1.5;
    checkCollision(pipe);

    // ✅ Skor artırma: boru kuşun soluna geçtiğinde
    if (!pipe.passed && pipe.x + pipe.width < bird.x) {
      score++;
      pipe.passed = true;
    }
  });

  // Sayaç efekti
  if (displayScore < score) {
    displayScore += 0.2;
    if (displayScore > score) displayScore = score;
  }

  if (pipes.length === 0 || pipes[pipes.length - 1].x < canvas.width - 200) {
    createPipe();
  }

  if (pipes.length > 0 && pipes[0].x + pipes[0].width < 0) {
    pipes.shift();
  }
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Kuş
  if (birdImg.complete && birdImg.naturalWidth > 0) {
    ctx.drawImage(birdImg, bird.x - bird.radius, bird.y - bird.radius, bird.radius*2, bird.radius*2);
  } else {
    ctx.fillStyle = "yellow";
    ctx.beginPath();
    ctx.arc(bird.x, bird.y, bird.radius, 0, Math.PI * 2);
    ctx.fill();
  }

  // Borular
  ctx.fillStyle = "green";
  pipes.forEach(pipe => {
    ctx.fillRect(pipe.x, 0, pipe.width, pipe.topHeight);
    ctx.fillRect(pipe.x, pipe.bottomY, pipe.width, canvas.height - pipe.bottomY);
  });

  // Skor (sol üstte sabit)
  if (gameStarted) {
    ctx.fillStyle = "black";
    ctx.font = "24px Arial";
    ctx.textAlign = "left";
    ctx.fillText("Skor: " + Math.floor(displayScore), 10, 30);
  }

  // Başlangıç ekranı (iki satır halinde ortada)
  if (!gameStarted) {
    ctx.fillStyle = "black";
    ctx.font = "24px Arial";
    ctx.textAlign = "center";
    ctx.fillText("Oyuna başlamak için", canvas.width / 2, canvas.height / 2 - 20);
    ctx.fillText("SPACE (boşluk) tuşuna basınız", canvas.width / 2, canvas.height / 2 + 20);
  }

  // Oyun bitti ekranı (ortada)
  if (gameOver) {
    ctx.fillStyle = "red";
    ctx.font = "36px Arial";
    ctx.textAlign = "center";
    ctx.fillText("Oyun Bitti!", canvas.width / 2, canvas.height / 2 - 20);
    ctx.font = "16px Arial";
    ctx.fillText("Yeniden başlatmak için SPACE tuşuna bas.", canvas.width / 2, canvas.height / 2 + 20);
  }
}

function gameLoop() {
  update();
  draw();
  requestAnimationFrame(gameLoop);
}

resetGame();
gameLoop();