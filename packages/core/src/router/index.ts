/**
 * 路由配置
 * 定义应用的所有路由
 */
import { createRouter, createWebHistory, RouteRecordRaw } from 'vue-router'

// 路由配置
const routes: RouteRecordRaw[] = [
  {
    path: '/',
    redirect: '/designer',
  },
  {
    path: '/designer',
    name: 'Designer',
    component: () => import('@core/views/designer/index.vue'),
    meta: {
      title: '模板设计器',
    },
  },
  {
    path: '/preview',
    name: 'Preview',
    component: () => import('@core/views/preview/index.vue'),
    meta: {
      title: '预览',
    },
  },
  {
    path: '/templates',
    name: 'Templates',
    component: () => import('@core/views/templates/index.vue'),
    meta: {
      title: '模板管理',
    },
  },
]

// 创建路由实例
const router = createRouter({
  history: createWebHistory(),
  routes,
})

// 路由守卫 - 设置页面标题
router.beforeEach((to, _from, next) => {
  document.title = `${to.meta.title || '打印模板设计器'}`
  next()
})

export default router
