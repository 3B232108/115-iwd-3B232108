import hero from './art/hero.webp'
import breakout from './art/breakout.webp'
import snake from './art/snake.webp'
import racing from './art/racing.webp'

export { hero }

export const games = [
  { id: 'breakout', title: '午夜磚牆', name: 'BREAKOUT', genre: '反彈打磚', art: breakout, color: '#ffc866', description: '用擋板接住彈球，打碎每一排磚塊。', keyboard: '← → 或 A / D 移動擋板', touch: '在畫面上拖曳擋板，或按住左右鍵。' },
  { id: 'snake', title: '夜行貪食蛇', name: 'SNAKE', genre: '路線反應', art: snake, color: '#ade68a', description: '吃下光點讓蛇身變長，別撞牆或咬到尾巴。', keyboard: '方向鍵或 W / A / S / D 轉向', touch: '滑動畫面轉向，或點按方向鍵。' },
  { id: 'racing', title: '午夜賽車', name: 'RACING', genre: '閃避競速', art: racing, color: '#c4a3ff', description: '在三條車道間穿梭，撐過越來越快的車流。', keyboard: '← → 或 A / D 切換車道', touch: '點按畫面左半或右半，或使用左右鍵。' },
]

export function getBest(id) {
  try {
    const score = Number(localStorage.getItem('blackcat:v3:best:' + id))
    return Number.isSafeInteger(score) && score > 0 ? score : 0
  } catch {
    return 0
  }
}

export function storeBest(id, score) {
  try {
    localStorage.setItem('blackcat:v3:best:' + id, String(Math.max(score, getBest(id))))
  } catch {
    // The current session still keeps its best score when storage is unavailable.
  }
}
