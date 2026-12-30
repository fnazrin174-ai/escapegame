
const mazeElement = document.getElementById("maze");

const levels = [
    {
        time: 60,
        map: [
            "###########",
            "#P..#.....#",
            "#.#.#.###.#",
            "#.#...K...#",
            "#.###.###.#",
            "#.....#...#",
            "###.#.#.#.#",
            "#...#...#E#",
            "###########"
        ]
    },
    {
        time: 90,
        map: [
            "#############",
            "#P....#.....#",
            "###.#.#.###.#",
            "#...#...#...#",
            "#.#####.#.#.#",
            "#K....T...#.#",
            "#.###.###.#.#",
            "#...#.....#.#",
            "###.#.###.#.#",
            "#...K...T..E#",
            "#############"
        ]
    },
    {
        time: 120,
        map: [
            "###############",
            "#P....#.......#",
            "###.#.#.#####.#",
            "#...#...#...#.#",
            "#.#####.#.#.#.#",
            "#K....T...#...#",
            "###.#####.###.#",
            "#...#...#.....#",
            "#.#.#.#.#####.#",
            "#.#...K...T...#",
            "#.#####.#####.#",
            "#.....#......E#",
            "###############"
        ]
    }
];

let map = [];
let player = { x: 1, y: 1 };

let score = 0;
let health = 3;
let keys = 0;
let level = 0;
let timeLeft = 60;

let paused = false;
let gameRunning = false;
let timerInterval = null;
let trapPositions = [];

function startGame() {
    document.getElementById("start-screen")
        .classList.add("hidden");

    document.getElementById("game-screen")
        .classList.remove("hidden");

    score = 0;
    health = 3;
    level = 0;

    loadLevel();
}

function loadLevel() {
    clearInterval(timerInterval);

    keys = 0;
    paused = false;
    gameRunning = true;

    document.getElementById("pause-btn").textContent = "PAUSE";

    const current = levels[level];

    map = current.map.map(row => row.split(""));
    timeLeft = current.time;

    trapPositions = [];

    map.forEach((row, y) => {
        row.forEach((cell, x) => {
            if (cell === "P") {
                player = { x, y };
                map[y][x] = ".";
            }

            if (cell === "T") {
                trapPositions.push({ x, y });
            }
        });
    });

    updateStats();
    drawMaze();

    timerInterval = setInterval(() => {

        if (!gameRunning || paused) return;

        timeLeft--;
        updateStats();

        if (timeLeft <= 0) {
            endGame(false);
        }

    }, 1000);
}

function drawMaze() {

    mazeElement.innerHTML = "";

    mazeElement.style.gridTemplateColumns =
        `repeat(${map[0].length}, 34px)`;

    map.forEach((row, y) => {

        row.forEach((cell, x) => {

            const div = document.createElement("div");
            div.classList.add("cell");

            if (cell === "#") {
                div.classList.add("wall");
                div.textContent = "🧱";
            }

            else if (cell === "K") {
                div.classList.add("key");
                div.textContent = "🗝️";
            }

            else if (cell === "T") {
                div.classList.add("trap");
                div.textContent = "🔥";
            }

            else if (cell === "E") {
                div.classList.add("exit");
                div.textContent = "🚪";
            }

            if (player.x === x && player.y === y) {
                div.className = "cell player";
                div.textContent = "🧑";
            }

            mazeElement.appendChild(div);

        });

    });
}

function movePlayer(dx, dy) {

    if (!gameRunning || paused) return;

    const newX = player.x + dx;
    const newY = player.y + dy;

    if (
        newY < 0 ||
        newY >= map.length ||
        newX < 0 ||
        newX >= map[0].length
    ) return;

    const target = map[newY][newX];

    if (target === "#") return;

    if (target === "K") {
        keys++;
        score += 100;
        map[newY][newX] = ".";
    }

    if (target === "T") {

        health--;

        score = Math.max(0, score - 50);

        map[newY][newX] = ".";

        if (health <= 0) {
            updateStats();
            endGame(false);
            return;
        }
    }

    if (target === "E") {

        const remainingKeys = map
            .flat()
            .filter(cell => cell === "K").length;

        if (remainingKeys > 0) {
            alert("Collect all the keys before exiting!");
            return;
        }

        score += timeLeft * 10 + 200;

        updateStats();
        drawMaze();

        endGame(true);
        return;
    }

    player.x = newX;
    player.y = newY;

    updateStats();
    drawMaze();
}

function updateStats() {

    document.getElementById("score").textContent = score;
    document.getElementById("health").textContent = health;
    document.getElementById("timer").textContent = timeLeft;
    document.getElementById("keys").textContent = keys;
    document.getElementById("level").textContent = level + 1;

}

function endGame(won) {

    clearInterval(timerInterval);

    gameRunning = false;

    document.getElementById("game-screen")
        .classList.add("hidden");

    document.getElementById("end-screen")
        .classList.remove("hidden");

    const title = document.getElementById("end-title");
    const message = document.getElementById("end-message");
    const nextBtn = document.getElementById("next-btn");

    if (won && level < levels.length - 1) {

        title.textContent = "🎉 LEVEL COMPLETED!";
        message.textContent =
            `Great job! Your score: ${score}`;

        nextBtn.classList.remove("hidden");

    }

    else if (won) {

        title.textContent = "🏆 YOU ESCAPED!";
        message.textContent =
            `Congratulations! Final score: ${score}`;

        nextBtn.classList.add("hidden");

    }

    else {

        title.textContent = "💀 GAME OVER!";
        message.textContent =
            `Your final score: ${score}. Try again!`;

        nextBtn.classList.add("hidden");

    }

}

function nextLevel() {

    if (level < levels.length - 1) {

        level++;

        document.getElementById("end-screen")
            .classList.add("hidden");

        document.getElementById("game-screen")
            .classList.remove("hidden");

        loadLevel();

    }

}

function restartGame() {

    clearInterval(timerInterval);

    document.getElementById("end-screen")
        .classList.add("hidden");

    document.getElementById("start-screen")
        .classList.add("hidden");

    document.getElementById("game-screen")
        .classList.remove("hidden");

    score = 0;
    health = 3;
    level = 0;

    loadLevel();

}

function togglePause() {

    if (!gameRunning) return;

    paused = !paused;

    document.getElementById("pause-btn").textContent =
        paused ? "RESUME" : "PAUSE";

}

// Keyboard controls

document.addEventListener("keydown", function(event) {

    const controls = {
        ArrowUp: [0, -1],
        ArrowDown: [0, 1],
        ArrowLeft: [-1, 0],
        ArrowRight: [1, 0],
        w: [0, -1],
        s: [0, 1],
        a: [-1, 0],
        d: [1, 0]
    };

    const move = controls[event.key];

    if (move) {
        event.preventDefault();
        movePlayer(move[0], move[1]);
    }

    if (event.key === "Escape") {
        togglePause();
    }

});
