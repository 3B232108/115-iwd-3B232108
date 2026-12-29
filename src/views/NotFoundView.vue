<template>
  <main id="main" class="page subpage narrow" tabindex="-1">
    <h1 tabindex="-1">找不到這個頁面</h1>
    <p class="intro">從遊戲櫃挑一款遊戲，或檢查分享網址。</p>
    <RouterLink class="button primary" :to="{ name: 'home', hash: '#games' }">返回遊戲櫃</RouterLink>
  </main>
</template>
