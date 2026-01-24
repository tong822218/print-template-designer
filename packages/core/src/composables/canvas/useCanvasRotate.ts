/**
 * 画布旋转系统
 * 处理元素旋转（含直线元素特殊逻辑）
 */
import { ref, type Ref } from 'vue'
import { useCanvasStore } from '@core/stores/canvas'
import { useAppStore } from '@core/stores/app'
import { ElementType } from '@core/types'

/**
 * 旋转起始数据
 */
export interface RotateStartData {
  elementId: string
  startX: number
  startY: number
}

/**
 * 旋转 Composable
 * @param canvasRef 画布 DOM 引用
 * @returns 旋转相关函数和状态
 */
export function useCanvasRotate(canvasRef: Ref<HTMLElement | undefined>) {
  const canvasStore = useCanvasStore()
  const appStore = useAppStore()

  /**
   * 是否正在旋转
   */
  const isRotating = ref(false)

  /**
   * 正在旋转的元素 ID
   */
  const rotateElementId = ref<string>()

  /**
   * 旋转开始时的鼠标角度
   */
  const rotateStartAngle = ref(0)

  /**
   * 旋转开始时的元素旋转角度
   */
  const rotateStartRotation = ref(0)

  /**
   * 是否已保存旋转历史记录
   */
  const hasSavedRotateHistory = ref(false)

  /**
   * 开始旋转元素
   *
   * @param data 旋转起始数据
   */
  const startRotate = (data: RotateStartData) => {
    const element = canvasStore.canvas.elements.find(el => el.id === data.elementId)
    if (!element || element.locked || !canvasRef.value) return

    // 计算元素中心点
    const centerX = element.x + element.width / 2
    const centerY = element.y + element.height / 2

    // 计算初始角度
    const rect = canvasRef.value.getBoundingClientRect()
    const mouseX = (data.startX - rect.left) / appStore.zoomScale
    const mouseY = (data.startY - rect.top) / appStore.zoomScale
    const startAngle = Math.atan2(mouseY - centerY, mouseX - centerX)

    isRotating.value = true
    rotateElementId.value = data.elementId
    rotateStartAngle.value = startAngle
    rotateStartRotation.value = element.rotation || 0
    hasSavedRotateHistory.value = false
  }

  /**
   * 处理旋转移动
   *
   * 包含普通元素旋转和直线元素特殊处理
   * 直线元素需要调整起点位置以保持旋转中心不变
   *
   * @param event 鼠标移动事件
   */
  const handleRotateMove = (event: MouseEvent) => {
    if (!rotateElementId.value || !canvasRef.value) return

    if (!hasSavedRotateHistory.value) {
      canvasStore.saveToHistory()
      hasSavedRotateHistory.value = true
    }

    const element = canvasStore.canvas.elements.find(el => el.id === rotateElementId.value)
    if (!element) return

    let centerX: number
    let centerY: number

    // 直线元素使用旋转按钮的位置作为旋转中心
    if (element.type === ElementType.LINE) {
      // 计算起点和终点
      const startRotation = element.rotation || 0
      const angle = (startRotation * Math.PI) / 180
      const endX = element.x + element.width * Math.cos(angle)
      const endY = element.y + element.width * Math.sin(angle)

      // 直线中点
      const lineCenterX = (element.x + endX) / 2
      const lineCenterY = (element.y + endY) / 2

      // 旋转按钮在直线中点上方30px的位置，沿直线方向向上
      // 向量方向：沿直线的反方向（向上）
      const dirX = Math.cos(angle)
      const dirY = Math.sin(angle)

      // 旋转按钮位置 = 中点 - 30px * 方向向量
      centerX = lineCenterX - 30 * dirX
      centerY = lineCenterY - 30 * dirY
    } else {
      centerX = element.x + element.width / 2
      centerY = element.y + element.height / 2
    }

    const rect = canvasRef.value.getBoundingClientRect()
    const mouseX = (event.clientX - rect.left) / appStore.zoomScale
    const mouseY = (event.clientY - rect.top) / appStore.zoomScale

    const currentAngle = Math.atan2(mouseY - centerY, mouseX - centerX)
    let newRotation =
      rotateStartRotation.value + ((currentAngle - rotateStartAngle.value) * 180) / Math.PI

    // 标准化角度到 0-360
    newRotation = ((newRotation % 360) + 360) % 360

    // 对于直线元素，需要调整起点位置以保持旋转中心不变
    if (element.type === ElementType.LINE) {
      const oldAngle = ((element.rotation || 0) * Math.PI) / 180
      const newAngle = (newRotation * Math.PI) / 180
      const width = element.width

      // 计算当前的中心点（旋转前的中点）
      const oldEndX = element.x + width * Math.cos(oldAngle)
      const oldEndY = element.y + width * Math.sin(oldAngle)
      const oldLineCenterX = (element.x + oldEndX) / 2
      const oldLineCenterY = (element.y + oldEndY) / 2

      // 旋转按钮位置（旋转中心）
      const oldDirX = Math.cos(oldAngle)
      const oldDirY = Math.sin(oldAngle)
      const rotateCenterX = oldLineCenterX - 30 * oldDirX
      const rotateCenterY = oldLineCenterY - 30 * oldDirY

      // 计算新的直线中点，使得旋转按钮位置保持不变
      // 新的直线中点 = 旋转中心 + 30px * 新方向
      const newDirX = Math.cos(newAngle)
      const newDirY = Math.sin(newAngle)
      const newLineCenterX = rotateCenterX + 30 * newDirX
      const newLineCenterY = rotateCenterY + 30 * newDirY

      // 计算新的起点，使得新的中点保持在计算的位置
      const newX = newLineCenterX - (width / 2) * Math.cos(newAngle)
      const newY = newLineCenterY - (width / 2) * Math.sin(newAngle)

      canvasStore.updateElementWithoutHistory(
        rotateElementId.value,
        {
          rotation: newRotation,
          x: newX,
          y: newY,
        },
        true
      ) // skipAutoPosition = true，避免重复调整位置
    } else {
      canvasStore.updateElementWithoutHistory(rotateElementId.value, { rotation: newRotation })
    }
  }

  /**
   * 结束旋转操作
   */
  const endRotate = () => {
    isRotating.value = false
    rotateElementId.value = undefined
    hasSavedRotateHistory.value = false
  }

  return {
    isRotating,
    rotateElementId,
    startRotate,
    handleRotateMove,
    endRotate,
  }
}
