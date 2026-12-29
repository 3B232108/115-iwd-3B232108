<script setup>
import { nextTick, watch } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
function focusMain() {
  const main = document.getElementById('main')
  main?.focus()
  main?.scrollIntoView()
}
watch(() => route.path, async (_, previous) => {
  if (!previous) return
  await nextTick()
  document.querySelector('main h1')?.focus({ preventScroll: true })
})
</script>

<template>
  <a class="skip" href="#main" @click.prevent="focusMain">跳到主要內容</a>
  <header class="topbar">
    <div class="page topbar-inner">
      <RouterLink class="brand" :to="{ name: 'home' }">
        <span class="cat-mark" aria-hidden="true"><i></i></span>
        <span>BLACK CAT <b>ARCADE</b></span>
      </RouterLink>
      <nav aria-label="主要導覽">
        <RouterLink :to="{ name: 'home', hash: '#games' }" :class="{ current: route.name === 'home' || route.meta.game }">遊戲櫃</RouterLink>
        <RouterLink :to="{ name: 'records' }">最高分</RouterLink>
        <RouterLink :to="{ name: 'counter' }">服務台</RouterLink>
      </nav>
    </div>
  </header>
  <RouterView />
  <footer class="footer">
    <div class="page footer-inner">
      <RouterLink class="brand" :to="{ name: 'home' }"><span class="cat-mark" aria-hidden="true"><i></i></span> BLACK CAT <b>ARCADE</b></RouterLink>
      <span>© 2026 黑貓街機廳</span>
    </div>
  </footer>
</template>
