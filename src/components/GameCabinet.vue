<script setup>
import { onMounted, onUnmounted, ref, computed } from 'vue'
import { getBest, storeBest } from '../games.js'
import { breakout } from './games/breakout.js'
import { snake } from './games/snake.js'
import { racing } from './games/racing.js'

const props = defineProps({ game: { type: Object, required: true } })
const canvas = ref()
const primaryAction = ref()
const score = ref(0)
const best = ref(getBest(props.game.id))
const lives = ref(0)
const state = ref('ready')
const detail = ref('')
const stateLabel = { ready: '準備開始', playing: '遊戲進行中', paused: '已暫停', over: '遊戲結束', won: '通關！' }
const actionLabel = computed(() => ({ ready: '開始遊戲', playing: '暫停', paused: '繼續遊戲', over: '再玩一次', won: '再玩一次' })[state.value])
const directions = props.game.id === 'snake' ? ['up', 'left', 'down', 'right'] : ['left', 'right']
const arrows = { up: '↑', down: '↓', left: '←', right: '→' }
const directionLabels = { up: '向上', down: '向下', left: '向左', right: '向右' }
const keys = { arrowup: 'up', arrowdown: 'down', arrowleft: 'left', arrowright: 'right', w: 'up', s: 'down', a: 'left', d: 'right' }

const held = new Set()
const frameStep = 1000 / 60
let ctx, frame, previous, accumulated, pendingBest, press, drag
const engine = { breakout, snake, racing }[props.game.id]({ add, lives, finish })

function add(points) {
  score.value += points
  if (score.value <= best.value) return
  best.value = score.value
  if (!pendingBest) pendingBest = window.setTimeout(save, 350)
}

function save() {
  window.clearTimeout(pendingBest)
  pendingBest = undefined
  if (best.value) storeBest(props.game.id, best.value)
}

function finish(status, message = '') {
  cancelAnimationFrame(frame)
  state.value = status
  detail.value = message
  held.clear()
  press = undefined
  drag = undefined
  save()
  if (canvas.value?.contains(document.activeElement)) primaryAction.value?.focus()
}

function run(reset) {
  if (reset) {
    save()
    score.value = 0
    engine.reset()
  }
  held.clear()
  press = undefined
  drag = undefined
  accumulated = 0
  previous = performance.now()
  state.value = 'playing'
  detail.value = ''
  engine.draw(ctx)
  canvas.value.focus({ preventScroll: true })
  cancelAnimationFrame(frame)
  frame = requestAnimationFrame(loop)
}

function toggle() {
  if (state.value === 'playing') finish('paused')
  else run(state.value !== 'paused')
}

function autoPause() {
  if (state.value === 'playing') finish('paused', '離開遊戲畫面，已自動暫停。')
}

function visibility() {
  if (document.hidden) autoPause()
}

function loop(now) {
  if (state.value === 'playing') {
    accumulated += Math.min(64, Math.max(0, now - previous))
    while (accumulated >= frameStep && state.value === 'playing') {
      accumulated -= frameStep
      engine.tick(held)
    }
    engine.draw(ctx)
  }
  previous = now
  if (state.value === 'playing') frame = requestAnimationFrame(loop)
}

function keyDown(event) {
  if (event.altKey || event.ctrlKey || event.metaKey || event.target.closest('input,textarea,select,[contenteditable]')) return
  const key = event.key.toLowerCase()
  const direction = keys[key]
  if (key === 'enter' && !event.target.closest('button,a')) {
    event.preventDefault()
    if (!event.repeat) toggle()
  } else if ((key === 'p' || key === 'escape') && ['playing', 'paused'].includes(state.value)) {
    event.preventDefault()
    if (!event.repeat) toggle()
  } else if (direction && directions.includes(direction) && state.value === 'playing') {
    event.preventDefault()
    held.add(direction)
    if (!event.repeat) engine.steer?.(direction)
  }
}

function keyUp(event) {
  held.delete(keys[event.key.toLowerCase()])
}

function padDown(event, direction) {
  if (state.value !== 'playing' || !engine.pointer || press) return
  press = { id: event.pointerId, direction }
  event.currentTarget.setPointerCapture(event.pointerId)
  held.add(direction)
}

function padUp(event) {
  if (press?.id !== event.pointerId) return
  held.delete(press.direction)
  press = undefined
}

function padClick(event, direction) {
  if (state.value !== 'playing') return
  if (engine.steer) engine.steer(direction)
  else if (event.detail === 0) {
    held.add(direction)
    engine.tick(held)
    engine.draw(ctx)
    held.delete(direction)
  }
}

function canvasDown(event) {
  if (state.value !== 'playing' || !event.isPrimary) return
  if (engine.pointer || props.game.id === 'snake') {
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY }
    event.currentTarget.setPointerCapture(event.pointerId)
    if (engine.pointer) canvasMove(event)
  } else {
    const rect = canvas.value.getBoundingClientRect()
    engine.steer(event.clientX - rect.left < rect.width / 2 ? 'left' : 'right')
  }
}

function canvasMove(event) {
  if (state.value !== 'playing' || !event.isPrimary) return
  if (engine.pointer && (drag?.id === event.pointerId || event.pointerType === 'mouse')) {
    const rect = canvas.value.getBoundingClientRect()
    engine.pointer((event.clientX - rect.left) * engine.width / rect.width)
    return
  }
  if (props.game.id !== 'snake' || drag?.id !== event.pointerId) return
  const dx = event.clientX - drag.x
  const dy = event.clientY - drag.y
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return
  engine.steer(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'))
  drag = { id: event.pointerId, x: event.clientX, y: event.clientY }
}

function canvasUp(event) {
  if (drag?.id === event.pointerId) drag = undefined
}

onMounted(() => {
  ctx = canvas.value.getContext('2d')
  engine.reset()
  engine.draw(ctx)
  window.addEventListener('keydown', keyDown)
  window.addEventListener('keyup', keyUp)
  window.addEventListener('blur', autoPause)
  window.addEventListener('pagehide', save)
  document.addEventListener('visibilitychange', visibility)
})

onUnmounted(() => {
  cancelAnimationFrame(frame)
  save()
  window.removeEventListener('keydown', keyDown)
  window.removeEventListener('keyup', keyUp)
  window.removeEventListener('blur', autoPause)
  window.removeEventListener('pagehide', save)
  document.removeEventListener('visibilitychange', visibility)
})
</script>

<template>
  <section class="cabinet" :aria-label="game.title + '遊戲機'">
    <dl class="scoreboard">
      <div><dt>目前分數</dt><dd data-score>{{ score }}</dd></div>
      <div><dt>最高分</dt><dd data-best>{{ best }}</dd></div>
      <div v-if="game.id === 'breakout'"><dt>生命</dt><dd>{{ lives }}</dd></div>
    </dl>
    <div class="game-display" :class="{ active: state === 'playing' }">
      <canvas ref="canvas" tabindex="0" :width="engine.width" :height="engine.height" :aria-label="game.title + '畫面'"
        @pointerdown="canvasDown" @pointermove="canvasMove" @pointerup="canvasUp" @pointercancel="canvasUp" @lostpointercapture="canvasUp">
        此瀏覽器需要支援 Canvas 才能顯示遊戲。
      </canvas>
      <div v-if="state !== 'playing'" class="game-overlay" aria-hidden="true">
        <strong>{{ stateLabel[state] }}</strong>
        <span v-if="detail">{{ detail }}</span>
      </div>
    </div>
    <p class="sr-only" aria-live="polite">{{ stateLabel[state] }} {{ detail }}</p>
    <div class="cabinet-actions">
      <button ref="primaryAction" type="button" class="button game-action" @click="toggle">{{ actionLabel }}</button>
      <button type="button" class="button subtle" :disabled="state === 'ready'" @click="run(true)">重新開始</button>
      <div class="direction-pad" role="group" aria-label="方向控制">
        <button v-for="direction in directions" :key="direction" type="button" :aria-label="directionLabels[direction]"
          :disabled="state !== 'playing'" @pointerdown="padDown($event, direction)" @pointerup="padUp"
          @pointercancel="padUp" @lostpointercapture="padUp" @click="padClick($event, direction)">{{ arrows[direction] }}</button>
      </div>
    </div>
  </section>
</template>
