const game = document.getElementById("game");

const scoreDisplay = document.getElementById("score");
const highscoreDisplay = document.getElementById("highscore");
const timeDisplay = document.getElementById("time");
const levelDisplay = document.getElementById("level");
const progressBar = document.getElementById("progress-bar");

let player;

// 🏆 highscore
let highscore = localStorage.getItem("highscore") || 0;
highscoreDisplay.innerText = highscore;

let score, gameOver, gameTime, level, levelTime;
let spawnRate, fallSpeed;

const goodFood = ["🍎","🍌","🍓","🍇","🍉","🥕","🥦","🍍","🍑","🍐"];
const badFood = ["🍔","🍟","🍕","🍩","🍪","🍫","🍬","🥤"];

/* 🧺 groza kustība (bounce + swing) */
function bouncePlayer() {
    if (!player) return;

    player.style.transition = "transform 0.12s ease";

    player.style.transform = `
        translateY(-12px)
        rotate(${Math.random() * 8 - 4}deg)
    `;

    setTimeout(() => {
        player.style.transform = `
            translateY(0px)
            rotate(0deg)
        `;
    }, 120);
}

/* 🖱️ pele */
game.addEventListener("mousemove", (e) => {
    if (!player || gameOver) return;

    const rect = game.getBoundingClientRect();
    let x = e.clientX - rect.left - 30;

    if (x < 0) x = 0;
    if (x > 340) x = 340;

    player.style.left = x + "px";
});

/* ⌨️ klaviatūra */
document.addEventListener("keydown", (e) => {
    if (!player || gameOver) return;

    const left = player.offsetLeft;

    if (e.key === "ArrowLeft" && left > 0) {
        player.style.left = left - 40 + "px";
    }
    if (e.key === "ArrowRight" && left < 340) {
        player.style.left = left + 40 + "px";
    }
});

/* 🚀 START */
function startGame() {
    game.innerHTML = '<div id="player">🧺</div>';
    player = document.getElementById("player");

    score = 0;
    gameOver = false;
    gameTime = 0;
    level = 1;
    levelTime = 0;

    spawnRate = 1200;
    fallSpeed = 3;

    scoreDisplay.innerText = score;
    levelDisplay.innerText = level;
    progressBar.style.width = "0%";

    spawnLoop();
}

/* ⏱️ time + level */
setInterval(() => {
    if (gameOver) return;

    gameTime++;
    levelTime++;

    timeDisplay.innerText = gameTime;

    let progress = (levelTime / 20) * 100;
    progressBar.style.width = progress + "%";

    if (levelTime >= 20) {
        levelTime = 0;
        progressBar.style.width = "0%";

        if (level < 4) {
            level++;
            levelDisplay.innerText = level;
        }

        spawnRate = Math.max(200, spawnRate - 150);
        fallSpeed += 0.8;
    }
}, 1000);

/* 🍎 objekti */
function createItem() {
    if (gameOver) return;

    const item = document.createElement("div");
    item.classList.add("item");

    const isGood = Math.random() > 0.35;

    item.innerHTML = isGood
        ? goodFood[Math.floor(Math.random() * goodFood.length)]
        : badFood[Math.floor(Math.random() * badFood.length)];

    item.dataset.good = isGood;
    item.style.left = Math.random() * 360 + "px";

    game.appendChild(item);

    let fall = 0;

    const interval = setInterval(() => {
        if (gameOver) return clearInterval(interval);

        fall += fallSpeed;
        item.style.top = fall + "px";

        const itemRect = item.getBoundingClientRect();
        const playerRect = player.getBoundingClientRect();

        if (
            itemRect.bottom > playerRect.top &&
            itemRect.left < playerRect.right &&
            itemRect.right > playerRect.left
        ) {
            if (item.dataset.good === "true") {
                score++;
                scoreDisplay.innerText = score;

                bouncePlayer();
            } else {
                endGame();
            }

            item.remove();
            clearInterval(interval);
        }

        if (fall > 600) {
            item.remove();
            clearInterval(interval);
        }
    }, 20);
}

/* 💀 GAME OVER */
function endGame() {
    gameOver = true;

    if (score > highscore) {
        highscore = score;
        localStorage.setItem("highscore", highscore);
        highscoreDisplay.innerText = highscore;
    }

    const screen = document.createElement("div");
    screen.id = "gameOverScreen";

    screen.innerHTML = `
        <h2>💀 Spēle beigusies</h2>
        <p>Punkti: ${score}</p>
        <p>Laiks: ${gameTime}s</p>
        <button onclick="startGame()">Restart</button>
    `;

    game.appendChild(screen);
}

/* 🔁 spawn loop */
function spawnLoop() {
    if (gameOver) return;

    createItem();

    if (level >= 2 && Math.random() < 0.4) createItem();
    if (level >= 3 && Math.random() < 0.5) createItem();
    if (level >= 4 && Math.random() < 0.7) createItem();

    setTimeout(spawnLoop, spawnRate);
}

/* ▶️ start */
startGame();