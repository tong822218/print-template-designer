/**
 * 应用全局状态管理
 * 管理应用级别的配置和状态
 */
import { defineStore } from 'pinia'

export const useAppStore = defineStore('app', {
  state: () => ({
    // 侧边栏折叠状态
    sidebarCollapsed: false,

    // 标尺显示状态
    showRuler: true,

    // 网格显示状态
    showGrid: true,

    // 缩放比例
    zoom: 100,

    // 主题模式
    theme: 'light' as 'light' | 'dark',
  }),

  getters: {
    /**
     * 获取缩放比例（小数形式）
     */
    zoomScale(state): number {
      return state.zoom / 100
    },
  },

  actions: {
    /**
     * 切换侧边栏折叠状态
     */
    toggleSidebar() {
      this.sidebarCollapsed = !this.sidebarCollapsed
    },

    /**
     * 切换标尺显示
     */
    toggleRuler() {
      this.showRuler = !this.showRuler
    },

    /**
     * 切换网格显示
     */
    toggleGrid() {
      this.showGrid = !this.showGrid
    },

    /**
     * 设置缩放比例
     */
    setZoom(zoom: number) {
      this.zoom = Math.max(25, Math.min(200, zoom))
    },

    /**
     * 切换主题
     */
    toggleTheme() {
      this.theme = this.theme === 'light' ? 'dark' : 'light'
    },
  },
})
