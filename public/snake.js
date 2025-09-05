(() => {
  // Config
  const size = 24; // grid tiles per row/col (board is 480px -> 20px tiles)
  const tile = 20; // px per tile (must match canvas size / size)
  const startLen = 4;
  const startSpeedMs = 140; // lower is faster
  const minSpeedMs = 60;

  // Canvas
  const canvas = document.getElementById('board');
  const ctx = canvas.getContext('2d');

  // HUD elements
  const elScore = document.getElementById('score');
  const elHigh = document.getElementById('high');
  const elSpeed = document.getElementById('speed');

  // Buttons
  const btnStart = document.getElementById('btn-start');
  const btnPause = document.getElementById('btn-pause');
  const btnRestart = document.getElementById('btn-restart');

  // Game state
  let snake = [];
  let dir = { x: 1, y: 0 };
  let pendingDir = dir;
  let food = spawnFood();
  let score = 0;
  let high = Number(localStorage.getItem('snake-high') || 0);
  let speedMs = startSpeedMs;
  let loopHandle = null;
  let paused = true;
  let grow = 0;

  elHigh.textContent = String(high);
  elSpeed.textContent = `${Math.round(startSpeedMs / speedMs)}x`;

  function reset() {
    snake = [];
    for (let i = startLen - 1; i >= 0; i--) {
      snake.push({ x: Math.floor(size / 3) + i, y: Math.floor(size / 2) });
    }
    dir = { x: 1, y: 0 };
    pendingDir = dir;
    score = 0;
    speedMs = startSpeedMs;
    grow = 0;
    food = spawnFood();
    elScore.textContent = '0';
    elSpeed.textContent = '1x';
  }

  function spawnFood() {
    // avoid spawning on the snake
    while (true) {
      const x = Math.floor(Math.random() * size);
      const y = Math.floor(Math.random() * size);
      if (!snake.some(s => s.x === x && s.y === y)) return { x, y };
    }
  }

  function start() {
    if (loopHandle) return;
    paused = false;
    loopHandle = setInterval(tick, speedMs);
  }

  function pause() {
    paused = true;
    if (loopHandle) clearInterval(loopHandle);
    loopHandle = null;
  }

  function restart() {
    pause();
    reset();
    draw();
    start();
  }

  function speedUp() {
    // called when food eaten to make it a bit faster
    const next = Math.max(minSpeedMs, Math.floor(speedMs * 0.94));
    if (next !== speedMs && !paused) {
      speedMs = next;
      clearInterval(loopHandle);
      loopHandle = setInterval(tick, speedMs);
      const factor = (startSpeedMs / speedMs).toFixed(1);
      elSpeed.textContent = `${factor}x`;
    } else {
      speedMs = next;
      const factor = (startSpeedMs / speedMs).toFixed(1);
      elSpeed.textContent = `${factor}x`;
    }
  }

  function tick() {
    // apply pending direction if it's not reversing on itself
    if (Math.abs(pendingDir.x) !== Math.abs(dir.x) || Math.abs(pendingDir.y) !== Math.abs(dir.y)) {
      dir = pendingDir;
    }

    const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };

    // wrap around
    head.x = (head.x + size) % size;
    head.y = (head.y + size) % size;

    // collision with self
    if (snake.some((s, i) => i && s.x === head.x && s.y === head.y)) {
      gameOver();
      return;
    }

    snake.unshift(head);
    if (head.x === food.x && head.y === food.y) {
      score += 10;
      elScore.textContent = String(score);
      food = spawnFood();
      grow += 1;
      speedUp();
    }

    if (grow > 0) {
      grow--;
    } else {
      snake.pop();
    }

    draw();
  }

  function gameOver() {
    pause();
    high = Math.max(high, score);
    localStorage.setItem('snake-high', String(high));
    elHigh.textContent = String(high);
    // flash effect
    flash('#9b1c1c');
  }

  function flash(color) {
    ctx.save();
    ctx.globalAlpha = 0.3;
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.restore();
  }

  function drawGrid() {
    ctx.strokeStyle = '#151825';
    ctx.lineWidth = 1;
    for (let i = 0; i <= size; i++) {
      ctx.beginPath();
      ctx.moveTo(i * tile, 0);
      ctx.lineTo(i * tile, size * tile);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, i * tile);
      ctx.lineTo(size * tile, i * tile);
      ctx.stroke();
    }
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawGrid();

    // draw food
    ctx.fillStyle = '#f59e0b';
    roundedRect(ctx, food.x * tile + 2, food.y * tile + 2, tile - 4, tile - 4, 4, true, false);

    // draw snake
    for (let i = 0; i < snake.length; i++) {
      const s = snake[i];
      const t = i / Math.max(1, snake.length - 1);
      const color = lerpColor([0, 215, 146], [100, 181, 246], t);
      ctx.fillStyle = `rgb(${color[0]},${color[1]},${color[2]})`;
      roundedRect(ctx, s.x * tile + 2, s.y * tile + 2, tile - 4, tile - 4, 4, true, false);
    }
  }

  function roundedRect(ctx, x, y, w, h, r, fill, stroke) {
    if (w < 2 * r) r = w / 2;
    if (h < 2 * r) r = h / 2;
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
    if (fill) ctx.fill();
    if (stroke) ctx.stroke();
  }

  function lerpColor(a, b, t) {
    return [
      Math.round(a[0] + (b[0] - a[0]) * t),
      Math.round(a[1] + (b[1] - a[1]) * t),
      Math.round(a[2] + (b[2] - a[2]) * t)
    ];
  }

  // Input handlers
  const keyDirs = {
    ArrowUp: { x: 0, y: -1 },
    ArrowDown: { x: 0, y: 1 },
    ArrowLeft: { x: -1, y: 0 },
    ArrowRight: { x: 1, y: 0 },
    w: { x: 0, y: -1 },
    a: { x: -1, y: 0 },
    s: { x: 0, y: 1 },
    d: { x: 1, y: 0 },
  };

  window.addEventListener('keydown', (e) => {
    const nd = keyDirs[e.key];
    if (!nd) return;
    // prevent reverse immediate
    if (snake.length > 1 && nd.x === -dir.x && nd.y === -dir.y) return;
    pendingDir = nd;
  });

  // Touch buttons
  document.querySelectorAll('.touch button[data-dir]').forEach(btn => {
    btn.addEventListener('click', () => {
      const name = btn.getAttribute('data-dir');
      const nd = keyDirs[
        name === 'up' ? 'ArrowUp' : name === 'down' ? 'ArrowDown' : name === 'left' ? 'ArrowLeft' : 'ArrowRight'
      ];
      if (snake.length > 1 && nd.x === -dir.x && nd.y === -dir.y) return;
      pendingDir = nd;
    });
  });

  // Buttons
  btnStart.addEventListener('click', start);
  btnPause.addEventListener('click', pause);
  btnRestart.addEventListener('click', restart);

  // Initialize
  reset();
  draw();
})();
