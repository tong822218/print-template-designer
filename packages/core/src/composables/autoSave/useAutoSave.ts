/**
 * 自动保存功能 Composable
 * 定时自动保存画布数据到 localStorage
 */
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
import { useCanvasStore } from '@core/stores/canvas'

/**
 * 自动保存配置
 */
const AUTO_SAVE_INTERVAL = 30000 // 30秒自动保存一次
const STORAGE_KEY = 'printTemplateAutoSave'

/**
 * 自动保存 Hook
 */
export function useAutoSave(enabled = ref(true)) {
  const canvasStore = useCanvasStore()

  // 最后保存时间
  const lastSaveTime = ref<Date | null>(null)

  // 是否正在保存
  const isSaving = ref(false)

  // 定时器引用
  let saveTimer: number | null = null
  // 上一次保存的内容快照（不包含 savedAt）
  const lastSnapshot = ref('')

  const createSnapshot = () => {
    return {
      width: canvasStore.canvas.width,
      height: canvasStore.canvas.height,
      backgroundColor: canvasStore.canvas.backgroundColor,
      elements: canvasStore.canvas.elements,
      selectedElementIds: [], // 不保存选中状态
    }
  }

  /**
   * 保存到 localStorage
   */
  const save = (force = false) => {
    if (!enabled.value) return

    try {
      isSaving.value = true

      const snapshot = createSnapshot()
      const snapshotString = JSON.stringify(snapshot)
      if (!force && snapshotString === lastSnapshot.value) {
        return
      }

      const canvasData = {
        ...snapshot,
        savedAt: new Date().toISOString(),
      }

      localStorage.setItem(STORAGE_KEY, JSON.stringify(canvasData))
      lastSaveTime.value = new Date()
      lastSnapshot.value = snapshotString

      console.log('[AutoSave] 已自动保存')
    } catch (error) {
      console.error('[AutoSave] 保存失败:', error)
    } finally {
      isSaving.value = false
    }
  }

  /**
   * 启动自动保存
   */
  const startAutoSave = () => {
    if (saveTimer !== null) return

    saveTimer = window.setInterval(() => {
      save()
    }, AUTO_SAVE_INTERVAL)
  }

  /**
   * 停止自动保存
   */
  const stopAutoSave = () => {
    if (saveTimer !== null) {
      clearInterval(saveTimer)
      saveTimer = null
    }
  }

  /**
   * 手动触发保存
   */
  const triggerSave = () => {
    save(true)
  }

  /**
   * 恢复自动保存的数据
   */
  const restoreAutoSave = () => {
    try {
      const data = localStorage.getItem(STORAGE_KEY)
      if (!data) return null

      const savedData = JSON.parse(data)

      // 检查数据是否过期（24小时）
      const savedTime = new Date(savedData.savedAt)
      const now = new Date()
      const hoursDiff = (now.getTime() - savedTime.getTime()) / (1000 * 60 * 60)

      if (hoursDiff > 24) {
        // 数据过期，删除
        localStorage.removeItem(STORAGE_KEY)
        return null
      }

      const { savedAt: _savedAt, ...snapshot } = savedData as Record<string, unknown>
      lastSnapshot.value = JSON.stringify(snapshot)
      lastSaveTime.value = savedTime

      return savedData
    } catch (error) {
      console.error('[AutoSave] 恢复失败:', error)
      return null
    }
  }

  /**
   * 清除自动保存的数据
   */
  const clearAutoSave = () => {
    localStorage.removeItem(STORAGE_KEY)
    lastSaveTime.value = null
    lastSnapshot.value = ''
  }

  /**
   * 格式化最后保存时间
   */
  const formatLastSaveTime = () => {
    if (!lastSaveTime.value) return '未保存'

    const now = new Date()
    const diff = now.getTime() - lastSaveTime.value.getTime()
    const seconds = Math.floor(diff / 1000)
    const minutes = Math.floor(seconds / 60)

    if (minutes < 1) {
      return '刚刚保存'
    } else if (minutes < 60) {
      return `${minutes}分钟前保存`
    } else {
      const hours = Math.floor(minutes / 60)
      return `${hours}小时前保存`
    }
  }

  // 启用状态变化时自动启动/停止
  watch(
    enabled,
    isEnabled => {
      if (isEnabled) {
        startAutoSave()
        save()
      } else {
        stopAutoSave()
      }
    },
    { immediate: false }
  )

  // 组件挂载时启动自动保存
  onMounted(() => {
    if (enabled.value) {
      startAutoSave()
      // 立即保存一次
      save()
    }
  })

  // 组件卸载时停止自动保存
  onBeforeUnmount(() => {
    stopAutoSave()
  })

  return {
    lastSaveTime,
    isSaving,
    formatLastSaveTime,
    triggerSave,
    restoreAutoSave,
    clearAutoSave,
    startAutoSave,
    stopAutoSave,
  }
}
