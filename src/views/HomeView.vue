<script setup>
import { RouterLink } from 'vue-router'
import { games, hero } from '../games.js'
</script>

<template>
  <main id="main" class="page homepage" tabindex="-1">
    <section class="hero" aria-labelledby="home-title">
      <img :src="hero" alt="" class="hero-art" fetchpriority="high" width="1100" height="734">
      <div class="hero-copy">
        <p class="hero-brand"><i aria-hidden="true"></i> BLACK CAT ARCADE <small>V3</small></p>
        <h1 id="home-title" tabindex="-1">黑貓<br><em>街機廳</em></h1>
        <p class="hero-desc">打磚塊、貪食蛇、賽車。<br>挑一台街機，挑戰你的最高分。</p>
        <RouterLink class="button primary" :to="{ name: 'home', hash: '#games' }">逛遊戲櫃 <span aria-hidden="true">↓</span></RouterLink>
      </div>
    </section>

    <section id="games" class="shelf" aria-labelledby="shelf-title">
      <div class="section-heading">
        <h2 id="shelf-title">遊戲櫃</h2>
        <span>3 款遊戲</span>
      </div>
      <div class="game-grid">
        <article v-for="game in games" :key="game.id" class="game-card" :style="{ '--game-color': game.color }">
          <RouterLink :to="{ name: game.id }" class="game-link" :aria-label="'開始玩' + game.title">
            <div class="cover"><img :src="game.art" width="600" height="400" alt="" decoding="async"><span>{{ game.genre }}</span></div>
            <div class="card-copy">
              <div><p class="game-code">{{ game.name }}</p><h3>{{ game.title }}</h3></div>
              <span class="play-icon" aria-hidden="true"></span>
              <p class="game-desc">{{ game.description }}</p>
            </div>
          </RouterLink>
        </article>
      </div>
    </section>
  </main>
</template>
