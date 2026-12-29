import { grid, paint } from './engine.js'

const moves = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }

export function snake({ add, finish }) {
  const columns = 20
  const rows = 16
  const size = 28
  const width = columns * size
  const height = rows * size
  let body, food, direction, queued, remaining, interval

  function reset() {
    body = [{ x: 7, y: 8 }, { x: 6, y: 8 }, { x: 5, y: 8 }]
    direction = 'right'
    queued = null
    food = { x: 10, y: 8 }
    interval = 10
    remaining = interval
  }

  function steer(next) {
    const [dx, dy] = moves[next]
    const [vx, vy] = moves[direction]
    if (queued || next === direction || (dx === -vx && dy === -vy)) return
    queued = next
  }

  function spawnFood() {
    const occupied = new Set(body.map(part => part.y * columns + part.x))
    const free = Array.from({ length: columns * rows }, (_, i) => i).filter(i => !occupied.has(i))
    if (!free.length) {
      food = null
      finish('won', '棋盤已經填滿！')
      return
    }
    const cell = free[Math.floor(Math.random() * free.length)]
    food = { x: cell % columns, y: Math.floor(cell / columns) }
  }

  function tick() {
    remaining -= 1
    if (remaining > 0) return
    direction = queued ?? direction
    queued = null
    const [dx, dy] = moves[direction]
    const next = { x: body[0].x + dx, y: body[0].y + dy }
    const eating = food.x === next.x && food.y === next.y
    const obstacles = eating ? body : body.slice(0, -1)
    if (next.x < 0 || next.x >= columns || next.y < 0 || next.y >= rows ||
        obstacles.some(part => part.x === next.x && part.y === next.y)) {
      finish('over', '撞到了！試著提前轉向。')
      return
    }
    body.unshift(next)
    if (eating) {
      add(10)
      interval = Math.max(5, interval - 0.24)
      spawnFood()
    } else body.pop()
    remaining = interval
  }

  function draw(ctx) {
    grid(ctx, width, height, size, '#0d201e', '#132925')
    if (food) {
      const x = food.x * size
      const y = food.y * size
      paint(ctx, '#ff8e91', x + 6, y + 8, 16, 15)
      paint(ctx, '#ffd5ba', x + 8, y + 9, 5, 4)
      paint(ctx, '#b4e79a', x + 13, y + 4, 7, 4)
    }
    body.forEach((segment, i) => {
      const x = segment.x * size
      const y = segment.y * size
      paint(ctx, i ? '#68c584' : '#c4f38e', x + 1, y + 1, size - 2, size - 2)
      paint(ctx, '#2a8c65', x + 2, y + size - 5, size - 4, 3)
      if (i === 0) {
        const [dx, dy] = moves[direction]
        const eyeX = x + 12 + dx * 6
        const eyeY = y + 12 + dy * 6
        paint(ctx, '#18342b', eyeX - dy * 6, eyeY - dx * 6, 4, 4)
        paint(ctx, '#18342b', eyeX + dy * 6, eyeY + dx * 6, 4, 4)
      }
    })
  }

  return { width, height, reset, tick, draw, steer }
}
