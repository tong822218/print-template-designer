/**
 * 画布拖放系统
 * 处理从工具栏拖放新元素到画布的功能
 */
import { type Ref } from 'vue'
import { useCanvasStore } from '@core/stores/canvas'
import { useAppStore } from '@core/stores/app'
import { ElementType } from '@core/types'

/**
 * 拖放 Composable
 * @param canvasRef 画布 DOM 引用
 * @returns 拖放相关函数
 */
export function useCanvasDrop(canvasRef: Ref<HTMLElement | undefined>) {
  const canvasStore = useCanvasStore()
  const appStore = useAppStore()

  /**
   * 处理拖拽进入事件
   *
   * 当用户从工具栏拖动元素进入画布区域时触发
   * 设置 dropEffect 为 'copy'，表示将复制元素到画布
   *
   * @param event 拖拽事件
   */
  const handleDragEnter = (event: DragEvent) => {
    event.preventDefault()
    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = 'copy'
    }
  }

  /**
   * 处理拖拽经过事件
   *
   * 当用户在画布区域拖动时持续触发
   * 保持 dropEffect 为 'copy'
   *
   * @param event 拖拽事件
   */
  const handleDragOver = (event: DragEvent) => {
    event.preventDefault()
    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = 'copy'
    }
  }

  /**
   * 处理放置元素事件
   *
   * 当用户释放鼠标，放置元素到画布时触发
   *
   * 处理流程：
   * 1. 获取拖动的元素类型（从 dataTransfer）
   * 2. 计算放置位置（考虑画布位置和缩放）
   * 3. 根据元素类型创建对应的元素
   *
   * @param event 拖拽事件
   */
  const handleDrop = (event: DragEvent) => {
    event.preventDefault()

    const elementType = event.dataTransfer?.getData('elementType')
    const elementContent = event.dataTransfer?.getData('text/plain')
    
    console.log('Drop:', { elementType, elementContent })

    if (!elementType || !canvasRef.value) return

    // 计算放置位置（相对于画布）
    const rect = canvasRef.value.getBoundingClientRect()
    const x = (event.clientX - rect.left) / appStore.zoomScale
    const y = (event.clientY - rect.top) / appStore.zoomScale

    // 根据元素类型创建对应元素
    switch (elementType) {
      case ElementType.TEXT:
        canvasStore.addTextElement(x, y, elementContent || undefined)
        break
      case ElementType.IMAGE:
        canvasStore.addImageElement(x, y, elementContent || '')
        break
      case ElementType.TABLE:
        canvasStore.addTableElement(x, y)
        break
      case ElementType.RECTANGLE:
        canvasStore.addRectangleElement(x, y)
        break
      case ElementType.CIRCLE:
        canvasStore.addCircleElement(x, y)
        break
      case ElementType.LINE:
        canvasStore.addLineElement(x, y)
        break
      case ElementType.BARCODE:
        canvasStore.addBarcodeElement(x, y)
        break
      case ElementType.QR_CODE:
        canvasStore.addQrCodeElement(x, y)
        break
      default:
        break
    }
  }

  return {
    handleDragEnter,
    handleDragOver,
    handleDrop,
  }
}
