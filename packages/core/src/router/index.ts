import { createRouter, createWebHashHistory } from 'vue-router'
import Designer from '@core/views/designer/index.vue'

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    {
      path: '/',
      name: 'designer',
      component: Designer,
    },
  ],
})

export default router
