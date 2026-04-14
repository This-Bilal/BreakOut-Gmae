const canvas = document.getElementById("gameCanvas");
const scoreDisplay = document.getElementById("score");
const gameMessage = document.getElementById("gameMessage");
const gameMessageText = document.getElementById("gameMessageText");
const ctx = canvas.getContext("2d");

canvas.width = 480;
canvas.height = 320;

let score = 0;
let gameOver = false;

const ball = {
    x: canvas.width / 2,
    y: canvas.height - 30,
    radius: 8,
    dx: 3,
    dy: -3,
    color: '#ff6f61'
}

const paddle = {
    x: (canvas.width - 80) / 2,
    width: 80,
    height: 10,
    dx: 7,
    dy: -3,
    color: '#ff6f61'
}

const brickRowCount = 3;
const brickColumnCount = 6;
const brickWidth = 70;
const brickHeight = 10;
const brickPadding = 10;
const brickOffSetTop = 30;
const brickOffSetLeft = 30;

const bricks = [];

for (let c = 0; c < brickColumnCount; c++) {
    bricks[c] = [];
    for (let r = 0; r < brickRowCount; r++) {
        bricks[c][r] = {
            x: 0,
            y: 0,
            status: 1,
            color: randomColor()
        }
    }
}
// console.log(bricks[c][r].color);

function randomColor() {
    const colors = ["#ff00ff", "#00ffff", "#ff0f10", "#00ff00", "#0000ff", "#ffff00"];

    return colors [Math.floor(Math.random()*colors.length)]
}

let leftPressed = false;
let rightPressed = false;

document.addEventListener("keydown", keyDownHandler);
document.addEventListener("keyup", keyUpHandler);

function keyDownHandler(e) {
    if (e.key === "Right" || e.key === "ArrowRight") {
        rightPressed = true;
    } else if (e.key === "Left" || e.key === "ArrowLeft") {
        leftPressed = true; 
    }
}

function keyUpHandler(e) {
    if (e.key === "Right" || e.key === "ArrowRight") {
        rightPressed = false;
    } else if (e.key === "Left" || e.key === "ArrowLeft") {
        leftPressed = false; 
    }
}

function drawBall() {
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
    ctx.fillStyle = ball.color
    ctx.fill();
    ctx.closePath();
}

function drawPaddle() {
    ctx.beginPath();
    ctx.rect(paddle.x, canvas.height - paddle.height, paddle.width, paddle.height);
    ctx.fillStyle = paddle.color;
    ctx.fill();
    ctx.closePath();
}

function drawBricks() {
    for (let c = 0; c < brickColumnCount; c++) {
    for (let r = 0; r < brickRowCount; r++) {
        if (bricks[c][r].status === 1) {
            const brickX = c * (brickWidth + brickPadding) + brickOffSetLeft;

            const brickY = r * (brickHeight + brickPadding) + brickOffSetTop
            bricks[c][r].x = brickX;
            bricks[c][r].y = brickY;
            
            ctx.beginPath();
            ctx.rect(brickX, brickY, brickWidth, brickHeight);
            ctx.fillStyle = bricks[c][r].color; 
            ctx.fill();
            ctx.closePath();
        }
    }
    }
}

function collisionDetection() {
    for (let c = 0; c < brickColumnCount; c++) {
        for (let r = 0; r < brickRowCount; r++) {
            const b = bricks[c][r]; 
            
            if (b.status === 1) {
                if (ball.x > b.x && ball.x < b.x + brickWidth && ball.y > b.y && ball.y < b.y + brickHeight) {
                    ball.dy = -ball.dy

                    b.status = 0;
                    score += 5;
                    scoreDisplay.innerHTML = `score: ${score}`;

                    if (score === brickColumnCount * brickRowCount * 5) {
                        showGameMessage("You win")
                        gameOver = true;
                    }
                }
            }
        }
    }
}

function showGameMessage(text) {
    gameMessageText.innerHTML = text;
    gameMessage.style.display = "block";
}

function update() {
    if (gameOver) return;

    // 1. ADD THIS: Paddle Movement Logic
    if (rightPressed && paddle.x < canvas.width - paddle.width) {
        paddle.x += paddle.dx;
    } else if (leftPressed && paddle.x > 0) {
        paddle.x -= paddle.dx;
    }

    // 2. Ball Movement
    ball.x += ball.dx;
    ball.y += ball.dy;

    // Ball Wall Collisions
    if (ball.x + ball.radius > canvas.width || ball.x - ball.radius < 0) {
        ball.dx = -ball.dx;
    }
    
    if (ball.y - ball.radius < 0) {
        ball.dy = -ball.dy;
    } else if (ball.y + ball.radius > canvas.height) {
        showGameMessage('game over');
        gameOver = true;
        return;
    }

    // Ball/Paddle Collision
    if (ball.y + ball.radius > canvas.height - paddle.height && ball.x > paddle.x && ball.x < paddle.x + paddle.width) {
        let impactPoint = ball.x - (paddle.x + paddle.width / 2);
        ball.dx = impactPoint * 0.15;
        ball.dy = -ball.dy;
    }

    collisionDetection();
}

function restartGame() {
    document.location.reload();
}

function gameLoop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawBall()
    drawPaddle()
    drawBricks()
    update()
    if (!gameOver) {
        requestAnimationFrame(gameLoop)
    }
}
gameLoop();