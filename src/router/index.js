import { createRouter, createWebHashHistory } from 'vue-router'
import { games } from '../games.js'
import HomeView from '../views/HomeView.vue'
import GameView from '../views/GameView.vue'
import CounterView from '../views/CounterView.vue'
import RecordsView from '../views/RecordsView.vue'
import NotFoundView from '../views/NotFoundView.vue'

const legacySections = { features: '/#games', games: '/#games', message: '/counter#message', ai: '/counter#ai', home: '/' }

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', name: 'home', component: HomeView },
    ...games.map(game => ({
      path: '/games/' + game.id, name: game.id, component: GameView,
      props: { game }, meta: { game: true, title: game.title },
    })),
    { path: '/games/runner', redirect: { name: 'snake' } },
    { path: '/games/coin', redirect: { name: 'racing' } },
    { path: '/records', name: 'records', component: RecordsView, meta: { title: '最高分' } },
    { path: '/counter', name: 'counter', component: CounterView, meta: { title: '服務台' } },
    ...Object.entries(legacySections).map(([old, target]) => ({ path: '/' + old, redirect: target })),
    { path: '/:pathMatch(.*)*', component: NotFoundView, meta: { title: '找不到頁面' } },
  ],
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition
    if (['#games', '#message', '#ai'].includes(to.hash) && document.getElementById(to.hash.slice(1))) {
      return { el: to.hash, top: 18 }
    }
    return { top: 0 }
  },
})

router.afterEach(to => {
  document.title = to.meta.title ? to.meta.title + ' | 黑貓街機廳' : '黑貓街機廳 | Black Cat Arcade V3'
})

export default router
