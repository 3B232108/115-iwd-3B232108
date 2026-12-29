import { clamp, grid, paint } from './engine.js'

export function breakout({ add, lives, finish }) {
  const width = 560
  const height = 400
  const paddle = { x: 230, y: 367, w: 100, h: 12 }
  const ball = { x: 0, y: 0, r: 6, vx: 0, vy: 0 }
  const colors = ['#ffe296', '#ffaf67', '#ff7b97', '#c794ff', '#847df2']
  let bricks
  let target

  function serve() {
    ball.x = paddle.x + paddle.w / 2
    ball.y = paddle.y - 16
    ball.vx = 1.5
    ball.vy = -4
  }

  function reset() {
    paddle.x = (width - paddle.w) / 2
    target = undefined
    lives.value = 3
    bricks = Array.from({ length: 40 }, (_, i) => ({
      x: 28 + (i % 8) * 64, y: 43 + Math.floor(i / 8) * 28,
      w: 56, h: 20, color: colors[Math.floor(i / 8)],
    }))
    serve()
  }

  function tick(held) {
    const movement = Number(held.has('right')) - Number(held.has('left'))
    if (movement) target = undefined
    const next = target ?? paddle.x + movement * 7
    paddle.x = clamp(next, 0, width - paddle.w)

    const previousX = ball.x
    const previousY = ball.y
    ball.x += ball.vx
    ball.y += ball.vy
    if (ball.x < ball.r || ball.x > width - ball.r) {
      ball.x = clamp(ball.x, ball.r, width - ball.r)
      ball.vx *= -1
    }
    if (ball.y < ball.r) {
      ball.y = ball.r
      ball.vy = Math.abs(ball.vy)
    }

    if (ball.vy > 0 && previousY + ball.r <= paddle.y && ball.y + ball.r >= paddle.y &&
        ball.x + ball.r >= paddle.x && ball.x - ball.r <= paddle.x + paddle.w) {
      const offset = clamp((ball.x - paddle.x - paddle.w / 2) / (paddle.w / 2), -1, 1)
      const speed = Math.min(8, Math.hypot(ball.vx, ball.vy) + 0.15)
      ball.x = clamp(ball.x, ball.r, width - ball.r)
      ball.y = paddle.y - ball.r
      ball.vx = speed * Math.sin(offset * 1.02)
      if (Math.abs(ball.vx) < 0.65) ball.vx = 0.65 * (Math.sign(ball.vx) || 1)
      ball.vy = -Math.sqrt(speed * speed - ball.vx * ball.vx)
    }

    const hit = bricks.findIndex(brick => ball.x + ball.r > brick.x && ball.x - ball.r < brick.x + brick.w &&
      ball.y + ball.r > brick.y && ball.y - ball.r < brick.y + brick.h)
    if (hit >= 0) {
      const [brick] = bricks.splice(hit, 1)
      if (previousY + ball.r <= brick.y || previousY - ball.r >= brick.y + brick.h) {
        ball.y = previousY
        ball.vy *= -1
      } else {
        ball.x = previousX
        ball.vx *= -1
      }
      add(10)
      if (!bricks.length) finish('won', '磚塊全部清除！')
    }

    if (ball.y - ball.r > height) {
      lives.value -= 1
      if (!lives.value) finish('over', '生命用盡，又差一點！')
      else {
        serve()
        finish('paused', '剩下 ' + lives.value + ' 條生命。')
      }
    }
  }

  function draw(ctx) {
    grid(ctx, width, height, 20, '#171122', '#1a1328')
    for (const brick of bricks) {
      paint(ctx, '#0b0710', brick.x + 3, brick.y + 4, brick.w, brick.h)
      paint(ctx, brick.color, brick.x, brick.y, brick.w, brick.h)
      paint(ctx, '#ffffff54', brick.x + 2, brick.y + 2, brick.w - 4, 4)
      paint(ctx, '#2a103f60', brick.x + 2, brick.y + brick.h - 5, brick.w - 4, 3)
    }
    paint(ctx, '#f29764', paddle.x, paddle.y + 5, paddle.w, 7)
    paint(ctx, '#ffcf75', paddle.x + 3, paddle.y, paddle.w - 6, 7)
    paint(ctx, '#ffdf9c88', ball.x - ball.r - 2, ball.y - ball.r - 2, 16, 16)
    paint(ctx, '#fff5e0', ball.x - 4, ball.y - 4, 8, 8)
  }

  return { width, height, reset, tick, draw, pointer(x) { target = x - paddle.w / 2 } }
}
