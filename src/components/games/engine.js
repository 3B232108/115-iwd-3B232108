export const clamp = (value, min, max) => Math.max(min, Math.min(value, max))

export function paint(ctx, color, x, y, width, height) {
  ctx.fillStyle = color
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(width), Math.round(height))
}

export function grid(ctx, width, height, size, base, alternate) {
  paint(ctx, base, 0, 0, width, height)
  for (let y = 0; y < height; y += size) {
    for (let x = (y / size % 2) * size; x < width; x += size * 2) {
      paint(ctx, alternate, x, y, size, size)
    }
  }
}
