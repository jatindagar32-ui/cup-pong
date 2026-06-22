const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const cupsCountText = document.getElementById("cupsCount");
const resetBtn = document.getElementById("resetBtn");

// Physics Constants
const gravity = 0.2;
const friction = 0.99; // Air resistance

// Ball State
let ball = {
    x: 100,
    y: 400,
    radius: 12,
    vx: 0,
    vy: 0,
    isFlying: false,
    isAiming: false
};

// Start position anchor for resetting
const startPos = { x: 100, y: 400 };
let mouse = { x: 0, y: 0 };

// Cup Configuration (Arranged as a classic 6-cup triangle layout on the right side)
let cups = [
    { x: 650, y: 420, radius: 20, active: true },
    { x: 690, y: 420, radius: 20, active: true },
    { x: 730, y: 420, radius: 20, active: true },
    { x: 670, y: 380, radius: 20, active: true },
    { x: 710, y: 380, radius: 20, active: true },
    { x: 690, y: 340, radius: 20, active: true }
];

// Event Listeners
canvas.addEventListener("mousedown", startAiming);
canvas.addEventListener("mousemove", dragAiming);
canvas.addEventListener("mouseup", launchBall);
resetBtn.addEventListener("click", resetGame);

function startAiming(e) {
    if (ball.isFlying) return;
    
    const rect = canvas.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    // Check if user clicked close enough to the ball
    let dist = Math.hypot(clickX - ball.x, clickY - ball.y);
    if (dist < 30) {
        ball.isAiming = true;
        mouse.x = clickX;
        mouse.y = clickY;
    }
}

function dragAiming(e) {
    if (!ball.isAiming) return;
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
}

function launchBall() {
    if (!ball.isAiming) return;
    ball.isAiming = false;

    // Calculate drag distance vector to create velocity (Slingshot mechanic)
    ball.vx = (startPos.x - mouse.x) * 0.15; 
    ball.vy = (startPos.y - mouse.y) * 0.15;
    ball.isFlying = true;
}

// Main Game Loop Update Function
function update() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // 1. Draw Cups
    let activeCount = 0;
    cups.forEach(cup => {
        if (cup.active) {
            activeCount++;
            // Draw cup body outline
            ctx.beginPath();
            ctx.arc(cup.x, cup.y, cup.radius, 0, Math.PI, false);
            ctx.lineWidth = 4;
            ctx.strokeStyle = "#ff4757";
            ctx.stroke();
            // Draw top rim line
            ctx.beginPath();
            ctx.moveTo(cup.x - cup.radius, cup.y);
            ctx.lineTo(cup.x + cup.radius, cup.y);
            ctx.strokeStyle = "#ffffff";
            ctx.stroke();
        }
    });
    cupsCountText.textContent = activeCount;

    // 2. Aiming Trajectory Line
    if (ball.isAiming) {
        ctx.beginPath();
        ctx.moveTo(ball.x, ball.y);
        // Draw path in opposite direction of mouse drag
        let targetX = ball.x + (startPos.x - mouse.x);
        let targetY = ball.y + (startPos.y - mouse.y);
        ctx.lineTo(targetX, targetY);
        ctx.strokeStyle = "rgba(255, 255, 255, 0.4)";
        ctx.setLineDash([5, 5]);
        ctx.stroke();
        ctx.setLineDash([]); // Reset dash lines
    }

    // 3. Ball Physics Mechanics
    if (ball.isFlying) {
        ball.vy += gravity; // Gravity pull
        ball.vx *= friction; // Air drag
        ball.x += ball.vx;
        ball.y += ball.vy;

        // Check for cup collisions (landing inside the top rim area)
        cups.forEach(cup => {
            if (cup.active && ball.vy > 0) { // Ball must be falling down to count
                let distance = Math.hypot(ball.x - cup.x, ball.y - cup.y);
                if (distance < cup.radius && ball.y >= cup.y - 10 && ball.y <= cup.y + 10) {
                    cup.active = false;
                    resetBall();
                }
            }
        });

        // Bounds checks (Out of bounds reset)
        if (ball.y > canvas.height || ball.x > canvas.width || ball.x < 0) {
            resetBall();
        }
    }

    // 4. Draw Ball
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
    ctx.fillStyle = "#ffa502";
    ctx.fill();
    ctx.closePath();

    requestAnimationFrame(update);
}

function resetBall() {
    ball.x = startPos.x;
    ball.y = startPos.y;
    ball.vx = 0;
    ball.vy = 0;
    ball.isFlying = false;
}

function resetGame() {
    resetBall();
    cups.forEach(cup => cup.active = true);
}

// Initialize loop
update();