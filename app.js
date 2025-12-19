const board = document.querySelector(".board");
const startButton = document.querySelector(".btn-start");
const modal = document.querySelector(".modal");
const startGameModal = document.querySelector(".start-game");
const gameOverModal = document.querySelector(".game-over");
const restartButton = document.querySelector(".btn-restart");

const highScoreElement = document.querySelector("#High-Score");
const scoreElement = document.querySelector("#Score");
const timeElement = document.querySelector("#time");

const blockSize = 40;

let highScore = Number(localStorage.getItem("highScore")) || 0;
let score = 0;
let time = "00-00";

highScoreElement.innerText = highScore;

const cols = 20;
const rows = 20;

let intervalId = null;
let timeIntervalId = null;

let snake = [{ x: 1, y: 3 }];
let direction = "right";

let food = generateFood();

const blocks = {};

/* CREATE GRID */
for (let row = 0; row < rows; row++) {
  for (let col = 0; col < cols; col++) {
    const block = document.createElement("div");
    block.classList.add("block");
    board.appendChild(block);
    blocks[`${row}-${col}`] = block;
  }
}

/* FOOD GENERATOR */
function generateFood() {
  return {
    x: Math.floor(Math.random() * rows),
    y: Math.floor(Math.random() * cols),
  };
}

/* GAME LOOP */
function render() {
  let head = { ...snake[0] };

  if (direction === "up") head.x--;
  if (direction === "down") head.x++;
  if (direction === "left") head.y--;
  if (direction === "right") head.y++;

  /* WALL COLLISION */
  if (head.x < 0 || head.x >= rows || head.y < 0 || head.y >= cols) {
    gameOver();
    return;
  }

  /* SELF COLLISION */
  for (let part of snake) {
    if (part.x === head.x && part.y === head.y) {
      gameOver();
      return;
    }
  }

  snake.unshift(head);

  /* FOOD */
  if (head.x === food.x && head.y === food.y) {
    score += 10;
    scoreElement.innerText = score;

    if (score > highScore) {
      highScore = score;
      localStorage.setItem("highScore", highScore);
      highScoreElement.innerText = highScore;
    }

    food = generateFood();
  } else {
    snake.pop();
  }

  draw();
}

/* DRAW */
function draw() {
  Object.values(blocks).forEach((b) =>
    b.classList.remove("fill", "food")
  );

  snake.forEach((s) =>
    blocks[`${s.x}-${s.y}`]?.classList.add("fill")
  );

  blocks[`${food.x}-${food.y}`]?.classList.add("food");
}

/* GAME OVER */
function gameOver() {
  clearInterval(intervalId);
  clearInterval(timeIntervalId);

  modal.style.display = "flex";
  startGameModal.style.display = "none";
  gameOverModal.style.display = "flex";
}

/* START GAME */
startButton.addEventListener("click", () => {
  modal.style.display = "none";
  startGameModal.style.display = "flex";
  gameOverModal.style.display = "none";

  intervalId = setInterval(render, 300);

  timeIntervalId = setInterval(() => {
    let [min, sec] = time.split("-").map(Number);
    sec++;
    if (sec === 60) {
      min++;
      sec = 0;
    }
    time = `${String(min).padStart(2, "0")}-${String(sec).padStart(2, "0")}`;
    timeElement.innerText = time;
  }, 1000);
});

/* RESTART */
restartButton.addEventListener("click", () => {
  clearInterval(intervalId);
  clearInterval(timeIntervalId);

  score = 0;
  time = "00-00";
  direction = "right";
  snake = [{ x: 1, y: 3 }];
  food = generateFood();

  scoreElement.innerText = score;
  timeElement.innerText = time;

  modal.style.display = "none";
  intervalId = setInterval(render, 300);
});

/* CONTROLS */
document.addEventListener("keydown", (e) => {
  if (e.key === "ArrowUp" && direction !== "down") direction = "up";
  if (e.key === "ArrowDown" && direction !== "up") direction = "down";
  if (e.key === "ArrowLeft" && direction !== "right") direction = "left";
  if (e.key === "ArrowRight" && direction !== "left") direction = "right";
});
