<script setup>
import { games, getBest } from '../games.js'
</script>
<template>
  <main id="main" class="page subpage narrow" tabindex="-1">
    <RouterLink class="back" :to="{ name: 'home', hash: '#games' }">← 返回遊戲櫃</RouterLink>
    <h1 tabindex="-1">最高分</h1>
    <p class="intro">每款遊戲獨立計分。紀錄儲存在目前的瀏覽器。</p>
    <ul class="record-list">
      <li v-for="game in games" :key="game.id" :style="{ '--game-color': game.color }">
        <RouterLink :to="{ name: game.id }">
          <img :src="game.art" alt="" width="120" height="76">
          <span>{{ game.title }}</span>
          <strong>{{ getBest(game.id) || '—' }}</strong>
          <span aria-hidden="true">↗</span>
        </RouterLink>
      </li>
    </ul>
  </main>
</template>
