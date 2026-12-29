import { clamp, paint } from './engine.js'

export function racing({ add, finish }) {
  const width = 560
  const height = 400
  const centers = [150, 280, 410]
  const playerY = height - 82
  const carWidth = 56
  const carHeight = 58
  let lane, playerX, distance, ticks, enemies

  function reset() {
    lane = 1
    playerX = centers[lane]
    distance = 0
    ticks = 0
    enemies = []
  }

  function steer(direction) {
    lane = clamp(lane + (direction === 'left' ? -1 : 1), 0, 2)
  }

  function tick() {
    ticks += 1
    const speed = Math.min(9.6, 4.1 + ticks / 540)
    distance += speed
    if (ticks % 6 === 0) add(1)
    if (ticks === 42 || (ticks > 42 && (ticks - 42) % 82 === 0)) {
      enemies.push({ x: centers[Math.floor(Math.random() * 3)], y: -carHeight })
    }
    playerX += (centers[lane] - playerX) * 0.32
    for (const enemy of enemies) enemy.y += speed
    enemies = enemies.filter(enemy => enemy.y < height + 10)
    if (enemies.some(enemy => Math.abs(enemy.x - playerX) < carWidth - 12 &&
        enemy.y + carHeight - 7 > playerY && enemy.y < playerY + carHeight - 7)) {
      finish('over', '撞車了！下一局再刷新紀錄。')
    }
  }

  function drawCar(ctx, cx, y, color, rival = false) {
    const x = cx - carWidth / 2
    paint(ctx, '#0c0b1b', x - 3, y + 8, carWidth + 6, 42)
    paint(ctx, color, x + 4, y, carWidth - 8, carHeight)
    paint(ctx, color, x, y + 13, carWidth, 32)
    paint(ctx, '#24223e', x + 10, y + 11, carWidth - 20, 12)
    paint(ctx, '#624aa2', x + 12, y + 29, carWidth - 24, 10)
    paint(ctx, rival ? '#fff4c9' : '#ff637f', x + 6, y + (rival ? 4 : 47), 10, 6)
    paint(ctx, rival ? '#fff4c9' : '#ff637f', x + carWidth - 16, y + (rival ? 4 : 47), 10, 6)
  }

  function draw(ctx) {
    paint(ctx, '#1b1032', 0, 0, width, height)
    paint(ctx, '#23203d', 76, 0, 408, height)
    for (let i = -1; i < 14; i++) {
      const y = i * 34 + distance % 68
      paint(ctx, i % 2 ? '#eaa6ff' : '#7060af', 76, y, 8, 34)
      paint(ctx, i % 2 ? '#eaa6ff' : '#7060af', 476, y, 8, 34)
      paint(ctx, '#3a2f55', 28, y, 30, 15)
      paint(ctx, '#3a2f55', 502, y, 30, 15)
    }
    for (const x of [214, 344]) {
      for (let y = distance % 62 - 62; y < height; y += 62) {
        paint(ctx, '#a498c1', x, y, 3, 28)
      }
    }
    for (const enemy of enemies) drawCar(ctx, enemy.x, enemy.y, '#f58caa', true)
    drawCar(ctx, playerX, playerY, '#c2a0ff')
  }

  return { width, height, reset, tick, draw, steer }
}
