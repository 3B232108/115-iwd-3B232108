<script setup>
import PlayerMessageForm from '../components/PlayerMessageForm.vue'
import BlackCatAi from '../components/BlackCatAi.vue'
import { games } from '../games.js'
</script>
<template>
  <main id="main" class="page subpage narrow" tabindex="-1">
    <RouterLink class="back" :to="{ name: 'home', hash: '#games' }">← 返回遊戲櫃</RouterLink>
    <h1 tabindex="-1">服務台</h1>
    <div class="counter-grid">
      <section id="message" class="panel"><h2>玩家留言</h2><p>留言儲存在這個瀏覽器。</p><PlayerMessageForm :game-options="games.map(game => game.title)" /></section>
      <section id="ai" class="panel"><h2>黑貓店員 AI</h2><p>需要在目前裝置啟動 LM Studio，並載入 qwen3.5-4b。</p><BlackCatAi /></section>
    </div>
  </main>
</template>
