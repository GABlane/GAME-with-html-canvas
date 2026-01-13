const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Game Dimensions based on 32x32 tiles for better visibility
const ROWS = 15;
const COLS = 30;
const TILE_SIZE = 32; 

canvas.width = COLS * TILE_SIZE;
canvas.height = ROWS * TILE_SIZE;

const tileSheet = new Image();
tileSheet.src = 'map0.png'; 
const charaSheet = new Image();
charaSheet.src = 'chara1.png';

// --- THE MAP GRID ---
// 0 = Grass, 1 = Water, 2 = Sand, 8 = Path/Stone
const tileMap = [
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]
];

// --- Character Variables ---
let charX = 100;
let charY = 0;
let velocityY = 0;
const gravity = 0.8;
const jumpPower = -15;
const groundLevel = canvas.height - 64; 
let moveSpeed = 5;
let frameX = 0;
let gameFrame = 0;
let facingLeft = false;
let isMoving = false;

const keys = {};
window.addEventListener('keydown', e => { 
    const key = e.key.toLowerCase();
    keys[key] = true; 
    if (key === 'w' && charY >= groundLevel) velocityY = jumpPower;
});
window.addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });

function update() {
    isMoving = false;
    if (keys.a) { charX -= moveSpeed; facingLeft = true; isMoving = true; }
    if (keys.d) { charX += moveSpeed; facingLeft = false; isMoving = true; }

    // Pose Logic
    if (charY < groundLevel) { frameX = 3; } 
    else if (isMoving) {
        gameFrame++;
        if (gameFrame % 10 === 0) frameX = (frameX + 1) % 3;
    } else { frameX = 0; }

    velocityY += gravity; 
    charY += velocityY;
    if (charY >= groundLevel) { charY = groundLevel; velocityY = 0; }
    charX = Math.max(0, Math.min(canvas.width - 64, charX));
}

function drawMap() {
    const SOURCE_TILE_SIZE = 16; // The actual size in map0.png
    
    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
            let tileIndex = tileMap[r][c];
            
            // Calculate source X and Y based on 16px increments
            // This assumes all your tiles are in a single row
            let sx = tileIndex * SOURCE_TILE_SIZE; 
            let sy = 0; 

            ctx.drawImage(
                tileSheet,
                sx, sy, SOURCE_TILE_SIZE, SOURCE_TILE_SIZE, // Grab 16x16 from png
                c * TILE_SIZE, r * TILE_SIZE,               // Draw as 32x32 on canvas
                TILE_SIZE, TILE_SIZE
            );
        }
    }
}

function drawCharacter() {
    ctx.save();
    if (facingLeft) {
        ctx.translate(charX + 64, charY); 
        ctx.scale(-1, 1);
        ctx.drawImage(charaSheet, frameX * 32, 0, 32, 32, 0, 0, 64, 64);
    } else {
        ctx.drawImage(charaSheet, frameX * 32, 0, 32, 32, charX, charY, 64, 64);
    }
    ctx.restore();
}

function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    update();
    drawMap();
    drawCharacter();
    requestAnimationFrame(animate);
}

let loadedCount = 0;
function checkAssets() { if (++loadedCount === 2) animate(); }
tileSheet.onload = checkAssets;
charaSheet.onload = checkAssets;