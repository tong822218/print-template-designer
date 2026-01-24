/**
 * 画布右键菜单系统
 * 管理右键菜单的状态和操作
 */
import { ref } from 'vue'
import { useCanvasStore } from '@core/stores/canvas'
import type { Element } from '@core/types'

/**
 * 右键菜单 Composable
 * @returns 右键菜单相关函数和状态
 */
export function useCanvasContextMenu() {
  const canvasStore = useCanvasStore()

  /**
   * 菜单显示状态
   */
  const contextMenuVisible = ref(false)

  /**
   * 菜单位置（X坐标）
   */
  const contextMenuX = ref(0)

  /**
   * 菜单位置（Y坐标）
   */
  const contextMenuY = ref(0)

  /**
   * 菜单关联的元素
   */
  const contextMenuElement = ref<Element | null>(null)

  /**
   * 显示右键菜单
   *
   * @param event 鼠标事件
   * @param elementId 元素ID
   */
  const showContextMenu = (event: MouseEvent, elementId: string) => {
    event.preventDefault()
    event.stopPropagation()

    const element = canvasStore.canvas.elements.find(el => el.id === elementId)
    if (!element) return

    // 如果右键的元素没有被选中，选中它
    if (!canvasStore.canvas.selectedElementIds.includes(elementId)) {
      canvasStore.setSelectedElements([elementId])
    }

    contextMenuElement.value = element
    contextMenuX.value = event.clientX
    contextMenuY.value = event.clientY
    contextMenuVisible.value = true
  }

  /**
   * 关闭右键菜单
   */
  const closeContextMenu = () => {
    contextMenuVisible.value = false
    contextMenuElement.value = null
  }

  /**
   * 菜单操作集合
   */
  const menuActions = {
    /**
     * 复制选中的元素
     */
    copy: () => {
      canvasStore.copySelectedElements()
      closeContextMenu()
    },

    /**
     * 粘贴元素
     */
    paste: () => {
      canvasStore.pasteElements()
      closeContextMenu()
    },

    /**
     * 删除选中的元素
     */
    delete: () => {
      canvasStore.deleteSelected()
      closeContextMenu()
    },

    /**
     * 将元素置于顶层
     */
    bringToFront: () => {
      canvasStore.bringToFront()
      closeContextMenu()
    },

    /**
     * 将元素上移一层
     */
    bringForward: () => {
      canvasStore.bringForward()
      closeContextMenu()
    },

    /**
     * 将元素下移一层
     */
    sendBackward: () => {
      canvasStore.sendBackward()
      closeContextMenu()
    },

    /**
     * 将元素置于底层
     */
    sendToBack: () => {
      canvasStore.sendToBack()
      closeContextMenu()
    },
  }

  return {
    contextMenuVisible,
    contextMenuX,
    contextMenuY,
    contextMenuElement,
    showContextMenu,
    closeContextMenu,
    menuActions,
  }
}
