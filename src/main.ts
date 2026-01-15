import { createApp } from 'vue'
import { createPinia } from 'pinia'
import router from './router'
import App from './App.vue'
import 'uno.css'
import './styles/main.scss'

// 创建 Vue 应用实例
const app = createApp(App)

// 配置 Pinia 状态管理
app.use(createPinia())

// 配置路由
app.use(router)

// 挂载应用
app.mount('#app')
