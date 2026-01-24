/**
 * 导出工具函数
 * 支持导出为图片和 PDF
 */
// @ts-expect-error - dom-to-image-more 没有类型定义
import domtoimage from 'dom-to-image-more'
import jsPDF from 'jspdf'

/**
 * 导出画布为图片
 * @param canvasElement - 画布 DOM 元素
 * @param filename - 文件名
 * @param format - 图片格式 (png, jpeg)
 * @param quality - 图片质量 (0-1, 仅对 jpeg 有效)
 */
export async function exportAsImage(
  canvasElement: HTMLElement,
  filename = 'template',
  format: 'png' | 'jpeg' = 'png',
  quality = 0.95
): Promise<void> {
  try {
    let dataUrl: string

    if (format === 'png') {
      // 使用 domtoimage 导出为 PNG
      dataUrl = await domtoimage.toPng(canvasElement, {
        bgcolor: '#ffffff',
        quality,
        width: canvasElement.offsetWidth * 2,
        height: canvasElement.offsetHeight * 2,
        style: {
          transform: 'scale(2)',
          transformOrigin: 'top left',
        },
      })
    } else {
      // 使用 domtoimage 导出为 JPEG
      dataUrl = await domtoimage.toJpeg(canvasElement, {
        bgcolor: '#ffffff',
        quality,
        width: canvasElement.offsetWidth * 2,
        height: canvasElement.offsetHeight * 2,
        style: {
          transform: 'scale(2)',
          transformOrigin: 'top left',
        },
      })
    }

    // 创建下载链接
    const link = document.createElement('a')
    link.href = dataUrl
    link.download = `${filename}.${format}`
    link.click()

    console.log('图片导出成功:', filename)
  } catch (error) {
    console.error('图片导出失败:', error)
    throw new Error('图片导出失败，请重试')
  }
}

/**
 * 导出画布为 PDF
 * @param canvasElement - 画布 DOM 元素
 * @param filename - 文件名
 * @param paperSize - 纸张尺寸 (默认 A4)
 */
export async function exportAsPDF(
  canvasElement: HTMLElement,
  filename = 'template',
  paperSize = 'a4'
): Promise<void> {
  try {
    // 先导出为高质量图片
    const dataUrl = await domtoimage.toPng(canvasElement, {
      bgcolor: '#ffffff',
      quality: 1,
      width: canvasElement.offsetWidth * 2,
      height: canvasElement.offsetHeight * 2,
      style: {
        transform: 'scale(2)',
        transformOrigin: 'top left',
      },
    })

    // 获取画布尺寸
    const rect = canvasElement.getBoundingClientRect()
    const canvasWidth = rect.width
    const canvasHeight = rect.height

    // 创建 PDF (横向如果需要)
    const isLandscape = canvasWidth > canvasHeight
    const pdf = new jsPDF({
      orientation: isLandscape ? 'landscape' : 'portrait',
      unit: 'px',
      format: paperSize as any,
    })

    // 计算图片在 PDF 中的尺寸（保持比例）
    const pdfWidth = pdf.internal.pageSize.getWidth()
    const pdfHeight = pdf.internal.pageSize.getHeight()

    const imgWidth = canvasWidth
    const imgHeight = canvasHeight

    // 计算缩放比例以适应 PDF 页面
    const scaleX = pdfWidth / imgWidth
    const scaleY = pdfHeight / imgHeight
    const scale = Math.min(scaleX, scaleY, 1) // 不放大，只缩小

    const finalWidth = imgWidth * scale
    const finalHeight = imgHeight * scale

    // 居中显示
    const x = (pdfWidth - finalWidth) / 2
    const y = (pdfHeight - finalHeight) / 2

    // 添加图片到 PDF
    pdf.addImage(dataUrl, 'PNG', x, y, finalWidth, finalHeight)

    // 保存 PDF
    pdf.save(`${filename}.pdf`)

    console.log('PDF 导出成功:', filename)
  } catch (error) {
    console.error('PDF 导出失败:', error)
    throw new Error('PDF 导出失败，请重试')
  }
}

/**
 * 导出选中的元素为图片
 * @param selectedElements - 选中的元素列表
 * @param filename - 文件名
 */
export async function exportSelectedAsImage(
  selectedElements: HTMLElement[],
  filename = 'selected-elements'
): Promise<void> {
  if (selectedElements.length === 0) {
    throw new Error('没有选中的元素')
  }

  try {
    // 创建临时容器包裹选中的元素
    const container = document.createElement('div')
    container.style.position = 'absolute'
    container.style.top = '-9999px'
    container.style.left = '-9999px'
    container.style.width = '100%'
    container.style.height = '100%'
    container.style.backgroundColor = 'transparent'

    selectedElements.forEach(el => {
      const clone = el.cloneNode(true) as HTMLElement
      container.appendChild(clone)
    })

    document.body.appendChild(container)

    // 导出图片
    const dataUrl = await domtoimage.toPng(container, {
      bgcolor: 'transparent',
      width: container.offsetWidth * 2,
      height: container.offsetHeight * 2,
      style: {
        transform: 'scale(2)',
        transformOrigin: 'top left',
      },
    })

    // 清理临时容器
    document.body.removeChild(container)

    // 下载图片
    const link = document.createElement('a')
    link.href = dataUrl
    link.download = `${filename}.png`
    link.click()

    console.log('选中元素导出成功:', filename)
  } catch (error) {
    console.error('选中元素导出失败:', error)
    throw new Error('选中元素导出失败，请重试')
  }
}
