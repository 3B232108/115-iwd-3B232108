<script setup>
import GameCabinet from '../components/GameCabinet.vue'
defineProps({ game: { type: Object, required: true } })
</script>

<template>
  <main id="main" class="page subpage game-page" tabindex="-1" :style="{ '--game-color': game.color }">
    <RouterLink class="back" :to="{ name: 'home', hash: '#games' }"><span aria-hidden="true">←</span> 返回遊戲櫃</RouterLink>
    <div class="game-layout">
      <div class="game-info">
        <p class="game-code">{{ game.name }}</p>
        <h1 tabindex="-1">{{ game.title }}</h1>
        <p class="intro">{{ game.description }}</p>
        <div class="instructions">
          <h2>操作方式</h2>
          <p>{{ game.keyboard }}</p>
          <p>{{ game.touch }}</p>
          <p>Enter 開始／繼續，P 或 Esc 暫停。</p>
        </div>
      </div>
      <GameCabinet :key="game.id" :game="game" />
    </div>
  </main>
</template>
