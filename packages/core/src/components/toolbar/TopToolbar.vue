<script setup lang="ts">
/**
 * 顶部工具栏组件
 * 包含保存、加载、预览、模板管理等功能
 * 分为两行：第一行主要操作，第二行面板切换和工具
 */
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useCanvasStore } from '@core/stores/canvas'
import { useAppStore } from '@core/stores/app'
import { useDataSourceStore } from '@core/stores/dataSource'
import { useConfig } from '@core/composables/useConfig'
import { exportAsImage, exportAsPDF } from '@core/utils/export'
import KeyboardShortcuts from '@core/components/help/KeyboardShortcuts.vue'
import ZoomControl from './ZoomControl.vue'
import SvgIcon from '@core/components/common/SvgIcon.vue'
import type { CanvasState, TextElement } from '@core/types'

// 获取配置
const { toolbarConfig } = useConfig()

/**
 * 面板引用类型
 */
interface PanelRefs {
  elementPanel?: {
    showPanel: () => void
    closePanel: () => void
    getVisibility: () => boolean
  }
  propertiesPanel?: {
    showPanel: () => void
    closePanel: () => void
    getVisibility: () => boolean
  }
  layerPanel?: {
    showPanel: () => void
    closePanel: () => void
    getVisibility: () => boolean
  }
  dataPanel?: {
    showPanel: () => void
    closePanel: () => void
    getVisibility: () => boolean
  }
}

// 定义 props
const props = defineProps<{
  panelRefs?: PanelRefs
}>()

// 定义事件
const emit = defineEmits<{
  (e: 'preview'): void
  (e: 'templates'): void
}>()

const canvasStore = useCanvasStore()
const appStore = useAppStore()
const dataSourceStore = useDataSourceStore()

// 快捷键帮助对话框引用
const shortcutsRef = ref<InstanceType<typeof KeyboardShortcuts>>()

/**
 * 面板可见性状态（computed，直接从面板获取实际状态）
 */
const panelVisibility = computed(() => ({
  elementPanel: props.panelRefs?.elementPanel?.getVisibility() ?? true,
  propertiesPanel: props.panelRefs?.propertiesPanel?.getVisibility() ?? true,
  layerPanel: props.panelRefs?.layerPanel?.getVisibility() ?? true,
  dataPanel: props.panelRefs?.dataPanel?.getVisibility() ?? true,
}))

/**
 * 显示快捷键帮助
 */
const showShortcutsHelp = () => {
  shortcutsRef.value?.show()
}

/**
 * 处理全局帮助事件
 */
const handleShowHelp = () => {
  showShortcutsHelp()
}

/**
 * 切换面板显示/隐藏
 */
const togglePanel = (panelName: 'elementPanel' | 'propertiesPanel' | 'layerPanel' | 'dataPanel') => {
  // 获取当前面板的实际可见性
  const currentVisibility = props.panelRefs?.[panelName]?.getVisibility() ?? true
  const shouldShow = !currentVisibility

  // 调用面板的方法
  const panel = props.panelRefs?.[panelName]
  if (shouldShow) {
    panel?.showPanel?.()
  } else {
    panel?.closePanel?.()
  }
}

// 组件挂载时监听全局帮助事件
onMounted(() => {
  window.addEventListener('show-shortcuts-help', handleShowHelp)
})

// 组件卸载时移除监听
onBeforeUnmount(() => {
  window.removeEventListener('show-shortcuts-help', handleShowHelp)
})

// 导出对话框状态
const showExportDialog = ref(false)
const exportFormat = ref<'image' | 'pdf'>('image')
const isExporting = ref(false)

// 计算是否可以撤销/重做
const canUndo = computed(() => canvasStore.canUndo)
const canRedo = computed(() => canvasStore.canRedo)

/**
 * 当前纸张信息
 */
const currentPaperInfo = computed(() => {
  const { width, height } = canvasStore.canvas
  const matchedPreset = presetPapers.find(p => p.width === width && p.height === height)
  return {
    name: matchedPreset?.name || '自定义',
    width,
    height,
    isPreset: !!matchedPreset,
  }
})

// 预设纸张尺寸
const presetPapers = [
  { name: 'A4', width: 794, height: 1123 },
  { name: 'A3', width: 1123, height: 1587 },
  { name: 'A5', width: 559, height: 794 },
  { name: 'Letter', width: 816, height: 1056 },
  { name: 'Legal', width: 816, height: 1344 },
  { name: 'B5', width: 709, height: 1001 },
]

// 对话框状态
const showSizeDialog = ref(false)
const selectedPreset = ref('A4')
const customWidth = ref(794)
const customHeight = ref(1123)

// 保存到 localStorage
const handleSave = () => {
  try {
    const canvasData = {
      width: canvasStore.canvas.width,
      height: canvasStore.canvas.height,
      backgroundColor: canvasStore.canvas.backgroundColor,
      elements: canvasStore.canvas.elements,
      selectedElementIds: [], // 不保存选中状态
    }

    localStorage.setItem('printTemplateData', JSON.stringify(canvasData))
    alert('保存成功！')
  } catch (error) {
    console.error('保存失败:', error)
    alert('保存失败，请重试！')
  }
}

// 从 localStorage 加载
const handleLoad = () => {
  try {
    const savedData = localStorage.getItem('printTemplateData')
    if (!savedData) {
      alert('没有找到保存的数据！')
      return
    }

    const canvasData = JSON.parse(savedData) as Omit<CanvasState, 'selectedElementIds'> & {
      selectedElementIds?: string[]
    }

    canvasStore.loadCanvas({
      width: canvasData.width,
      height: canvasData.height,
      backgroundColor: canvasData.backgroundColor,
      elements: canvasData.elements,
      selectedElementIds: canvasData.selectedElementIds || [],
    })

    alert('加载成功！')
  } catch (error) {
    console.error('加载失败:', error)
    alert('加载失败，请重试！')
  }
}

// 撤销操作
const handleUndo = () => {
  canvasStore.undo()
}

// 重做操作
const handleRedo = () => {
  canvasStore.redo()
}

// 显示调整大小对话框
const showAdjustSizeDialog = () => {
  // 初始化当前画布尺寸
  customWidth.value = canvasStore.canvas.width
  customHeight.value = canvasStore.canvas.height

  // 查找匹配的预设
  const matchedPreset = presetPapers.find(
    p => p.width === canvasStore.canvas.width && p.height === canvasStore.canvas.height
  )
  selectedPreset.value = matchedPreset?.name || 'custom'

  showSizeDialog.value = true
}

// 显示导出对话框
const showExportOptions = () => {
  showExportDialog.value = true
}

// 执行导出
const handleExport = async () => {
  if (isExporting.value) return

  try {
    isExporting.value = true

    // 获取画布 DOM 元素
    const canvasElement = document.querySelector('.canvas') as HTMLElement
    if (!canvasElement) {
      throw new Error('找不到画布元素')
    }

    // 生成文件名（使用时间戳）
    const timestamp = new Date().toISOString().slice(0, 19).replace(/[:-]/g, '')
    const filename = `template-${timestamp}`

    if (exportFormat.value === 'image') {
      await exportAsImage(canvasElement, filename, 'png')
    } else {
      await exportAsPDF(canvasElement, filename)
    }

    showExportDialog.value = false
    alert('导出成功！')
  } catch (error: any) {
    console.error('导出失败:', error)
    alert(error.message || '导出失败，请重试')
  } finally {
    isExporting.value = false
  }
}

// 预览
const handlePreview = () => {
  emit('preview')
}

// 模板管理
const handleTemplates = () => {
  emit('templates')
}

// 应用画布大小
const applyCanvasSize = () => {
  if (selectedPreset.value === 'custom') {
    // 自定义尺寸
    if (customWidth.value < 100 || customHeight.value < 100) {
      alert('画布尺寸不能小于 100x100！')
      return
    }
    canvasStore.setCanvasSize(customWidth.value, customHeight.value)
  } else {
    // 预设尺寸
    const preset = presetPapers.find(p => p.name === selectedPreset.value)
    if (preset) {
      canvasStore.setCanvasSize(preset.width, preset.height)
    }
  }

  showSizeDialog.value = false
}

// 预设变化时更新尺寸
const onPresetChange = () => {
  if (selectedPreset.value !== 'custom') {
    const preset = presetPapers.find(p => p.name === selectedPreset.value)
    if (preset) {
      customWidth.value = preset.width
      customHeight.value = preset.height
    }
  }
}

/**
 * 清空画布
 */
const handleClearCanvas = () => {
  if (confirm('确定要清空画布吗？此操作将删除所有元素，不可恢复。')) {
    canvasStore.clearElements()
  }
}

/**
 * 当前选中的元素
 */
const selectedElements = computed(() => {
  return canvasStore.canvas.elements.filter(el =>
    canvasStore.canvas.selectedElementIds.includes(el.id)
  )
})

/**
 * 是否选中了单个文本元素
 */
const isSingleTextSelected = computed(() => {
  const selected = selectedElements.value
  return selected.length === 1 && selected[0].type === 'text'
})

/**
 * 当前选中的文本元素
 */
const selectedTextElement = computed((): TextElement | null => {
  if (!isSingleTextSelected.value) return null
  return selectedElements.value[0] as TextElement
})

/**
 * 设置文本水平对齐
 */
const setTextAlign = (align: 'left' | 'center' | 'right') => {
  if (!selectedTextElement.value) return
  canvasStore.updateElement(selectedTextElement.value.id, { textAlign: align })
}

/**
 * 设置文本垂直对齐
 */
const setTextVerticalAlign = (align: 'top' | 'middle' | 'bottom') => {
  if (!selectedTextElement.value) return
  canvasStore.updateElement(selectedTextElement.value.id, { verticalAlign: align })
}
</script>

<template>
  <div class="top-toolbar">
    <!-- 第一行：主要操作按钮 -->
    <div class="toolbar-row toolbar-primary">
      <!-- 左侧：标题 -->
      <div class="toolbar-left">
        <h1 class="toolbar-title">模板设计器</h1>
        <!-- 画布信息（可点击调整） -->
        <div class="canvas-info">
          <div class="info-badge" @click="showAdjustSizeDialog" title="点击调整画布大小">
            <SvgIcon name="canvas" :size="14" />
            <span class="paper-name">{{ currentPaperInfo.name }}</span>
            <span class="paper-dimensions"
              >{{ currentPaperInfo.width }} × {{ currentPaperInfo.height }} px</span
            >
          </div>
        </div>
      </div>

      <div class="toolbar-right">
        <!-- 数据预览控制 -->
        <div class="preview-controls" v-if="dataSourceStore.isPreviewMode">
          <button class="icon-only-btn" @click="dataSourceStore.prevRow" title="上一条数据">
             <SvgIcon name="arrowLeft" :size="16" />
          </button>
          <span class="data-index">{{ dataSourceStore.currentDataIndex + 1 }} / {{ dataSourceStore.mockData.length }}</span>
          <button class="icon-only-btn" @click="dataSourceStore.nextRow" title="下一条数据">
             <SvgIcon name="arrowRight" :size="16" />
          </button>
        </div>

        <button 
          v-if="toolbarConfig.buttons.includes('preview')"
          class="toolbar-btn" 
          :class="{ active: dataSourceStore.isPreviewMode }" 
          @click="dataSourceStore.togglePreviewMode"
        >
          <SvgIcon name="eye" :size="16" />
          <span>{{ dataSourceStore.isPreviewMode ? '退出预览' : '数据预览' }}</span>
        </button>

        <div class="toolbar-divider" v-if="toolbarConfig.buttons.includes('preview')" />

        <button v-if="toolbarConfig.buttons.includes('save')" class="toolbar-btn" @click="handleSave">
          <SvgIcon name="save" :size="16" />
          <span>保存</span>
        </button>

        <button v-if="toolbarConfig.buttons.includes('load')" class="toolbar-btn" @click="handleLoad">
          <SvgIcon name="load" :size="16" />
          <span>加载</span>
        </button>

        <button v-if="toolbarConfig.buttons.includes('preview')" class="toolbar-btn" @click="handlePreview">
          <SvgIcon name="preview" :size="16" />
          <span>预览</span>
        </button>
        <button v-if="toolbarConfig.buttons.includes('export')" class="toolbar-btn" @click="showExportOptions">
          <SvgIcon name="export" :size="16" />
          <span>导出</span>
        </button>

        <button v-if="toolbarConfig.buttons.includes('templates')" class="toolbar-btn" @click="handleTemplates">
          <SvgIcon name="template" :size="16" />
          <span>模板管理</span>
        </button>

        <!-- 自定义按钮 -->
        <template v-for="btn in toolbarConfig.customButtons" :key="btn.id">
          <div v-if="btn.type === 'separator'" class="toolbar-divider" />
          <button 
            v-else
            class="toolbar-btn" 
            @click="btn.action?.()"
            :disabled="typeof btn.disabled === 'function' ? btn.disabled() : btn.disabled"
          >
            <component :is="btn.icon" v-if="typeof btn.icon === 'object'" />
            <SvgIcon v-else-if="typeof btn.icon === 'string'" :name="btn.icon" :size="16" />
            <span v-if="btn.title">{{ btn.title }}</span>
          </button>
        </template>
      </div>
    </div>

    <!-- 第二行：画布信息和工具 -->
    <div class="toolbar-row toolbar-secondary">
      <!-- 左侧：撤销/重做、缩放、文本对齐 -->
      <div class="toolbar-left-secondary">
        <!-- 撤销/重做（仅图标） -->
        <button
          class="icon-only-btn"
          :disabled="!canUndo"
          title="撤销 (Ctrl+Z)"
          @click="handleUndo"
        >
          <SvgIcon name="undo" :size="16" />
        </button>

        <button
          class="icon-only-btn"
          :disabled="!canRedo"
          title="重做 (Ctrl+Shift+Z)"
          @click="handleRedo"
        >
          <SvgIcon name="redo" :size="16" />
        </button>

        <!-- 缩放控制 -->
        <ZoomControl />

        <div class="toolbar-divider" />
        <!-- 清空画布按钮 -->
        <button class="icon-only-btn" title="清空画布" @click="handleClearCanvas">
          <SvgIcon name="clear" :size="16" />
        </button>

        <div class="toolbar-divider" />

        <!-- 文本对齐按钮组（仅当选中文本时可用） -->
        <div class="text-align-group" v-if="isSingleTextSelected">
          <button
            class="icon-only-btn"
            :class="{ active: selectedTextElement?.textAlign === 'left' }"
            title="左对齐"
            @click="setTextAlign('left')"
          >
            <SvgIcon name="alignLeftText" :size="16" />
          </button>

          <button
            class="icon-only-btn"
            :class="{ active: selectedTextElement?.textAlign === 'center' }"
            title="居中对齐"
            @click="setTextAlign('center')"
          >
            <SvgIcon name="alignCenterText" :size="16" />
          </button>

          <button
            class="icon-only-btn"
            :class="{ active: selectedTextElement?.textAlign === 'right' }"
            title="右对齐"
            @click="setTextAlign('right')"
          >
            <SvgIcon name="alignRightText" :size="16" />
          </button>

          <div class="toolbar-divider" style="width: 4px; margin: 0 4px" />

          <button
            class="icon-only-btn"
            :class="{ active: selectedTextElement?.verticalAlign === 'top' }"
            title="顶端对齐"
            @click="setTextVerticalAlign('top')"
          >
            <SvgIcon name="alignTopText" :size="16" />
          </button>

          <button
            class="icon-only-btn"
            :class="{ active: selectedTextElement?.verticalAlign === 'middle' }"
            title="垂直居中"
            @click="setTextVerticalAlign('middle')"
          >
            <SvgIcon name="alignMiddleText" :size="16" />
          </button>

          <button
            class="icon-only-btn"
            :class="{ active: selectedTextElement?.verticalAlign === 'bottom' }"
            title="底端对齐"
            @click="setTextVerticalAlign('bottom')"
          >
            <SvgIcon name="alignBottomText" :size="16" />
          </button>
        </div>
      </div>

      <!-- 右侧：面板切换按钮 -->
      <div class="toolbar-right-secondary">
        <!-- 面板切换按钮 -->
        <div class="panel-toggles">
          <button
            class="panel-toggle-btn"
            :class="{ active: panelVisibility.elementPanel }"
            title="元素库"
            @click="togglePanel('elementPanel')"
          >
            <SvgIcon name="element" :size="18" />
          </button>

          <button
            class="panel-toggle-btn"
            :class="{ active: panelVisibility.dataPanel }"
            title="数据源"
            @click="togglePanel('dataPanel')"
          >
            <SvgIcon name="database" :size="18" />
          </button>

          <button
            class="panel-toggle-btn"
            :class="{ active: panelVisibility.propertiesPanel }"
            title="属性"
            @click="togglePanel('propertiesPanel')"
          >
            <SvgIcon name="properties" :size="18" />
          </button>

          <button
            class="panel-toggle-btn"
            :class="{ active: panelVisibility.layerPanel }"
            title="图层"
            @click="togglePanel('layerPanel')"
          >
            <SvgIcon name="layers" :size="18" />
          </button>

          <!-- 标尺（仅图标） -->
          <button
            class="icon-only-btn"
            :class="{ active: appStore.showRuler }"
            title="显示/隐藏标尺"
            @click="appStore.toggleRuler()"
          >
            <SvgIcon name="ruler" :size="16" />
          </button>
        </div>

        <div class="toolbar-divider" />

        <!-- 帮助（仅图标） -->
        <button class="icon-only-btn" @click="showShortcutsHelp" title="快捷键帮助 (Ctrl+/)">
          <SvgIcon name="help" :size="16" />
        </button>
      </div>
    </div>
  </div>

  <!-- 导出对话框 -->
  <Teleport to="body">
    <div v-if="showExportDialog" class="dialog-overlay" @click.self="showExportDialog = false">
      <div class="dialog-content">
        <div class="dialog-header">
          <h2>导出模板</h2>
          <button class="close-btn" @click="showExportDialog = false">×</button>
        </div>

        <div class="dialog-body">
          <div class="form-group">
            <label class="form-label">导出格式</label>
            <div class="export-format-options">
              <label class="format-option">
                <input v-model="exportFormat" type="radio" value="image" :disabled="isExporting" />
                <div class="format-option-content">
                  <SvgIcon name="image" :size="24" />
                  <div>
                    <div class="format-title">图片 (PNG)</div>
                    <div class="format-desc">导出为高清图片</div>
                  </div>
                </div>
              </label>

              <label class="format-option">
                <input v-model="exportFormat" type="radio" value="pdf" :disabled="isExporting" />
                <div class="format-option-content">
                  <SvgIcon name="template" :size="24" />
                  <div>
                    <div class="format-title">PDF 文档</div>
                    <div class="format-desc">导出为 PDF 文档</div>
                  </div>
                </div>
              </label>
            </div>
          </div>

          <div class="form-info">
            <SvgIcon name="help" :size="14" />
            <span>导出的文件将包含当前画布的所有元素</span>
          </div>
        </div>

        <div class="dialog-footer">
          <button
            class="btn btn-secondary"
            :disabled="isExporting"
            @click="showExportDialog = false"
          >
            取消
          </button>
          <button class="btn btn-primary" @click="handleExport" :disabled="isExporting">
            {{ isExporting ? '导出中...' : '导出' }}
          </button>
        </div>
      </div>
    </div>
  </Teleport>

  <!-- 调整画布大小对话框 -->
  <Teleport to="body">
    <div v-if="showSizeDialog" class="dialog-overlay" @click.self="showSizeDialog = false">
      <div class="dialog-content">
        <div class="dialog-header">
          <h2>调整画布大小</h2>
          <button class="close-btn" @click="showSizeDialog = false">×</button>
        </div>

        <div class="dialog-body">
          <div class="form-group">
            <label class="form-label">预设纸张</label>
            <select v-model="selectedPreset" class="form-select" @change="onPresetChange">
              <option v-for="paper in presetPapers" :key="paper.name" :value="paper.name">
                {{ paper.name }} ({{ paper.width }} x {{ paper.height }} px)
              </option>
              <option value="custom">自定义</option>
            </select>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label class="form-label">宽度</label>
              <input
                v-model.number="customWidth"
                type="number"
                class="form-input"
                :disabled="selectedPreset !== 'custom'"
                min="100"
              />
            </div>

            <div class="form-group">
              <label class="form-label">高度</label>
              <input
                v-model.number="customHeight"
                type="number"
                class="form-input"
                :disabled="selectedPreset !== 'custom'"
                min="100"
              />
            </div>
          </div>

          <div class="form-info">
            <SvgIcon name="help" :size="14" />
            <span>1 mm ≈ 3.78 px (96 DPI)</span>
          </div>
        </div>

        <div class="dialog-footer">
          <button class="btn btn-secondary" @click="showSizeDialog = false">取消</button>
          <button class="btn btn-primary" @click="applyCanvasSize">应用</button>
        </div>
      </div>
    </div>
  </Teleport>

  <!-- 快捷键帮助对话框 -->
  <KeyboardShortcuts ref="shortcutsRef" />
</template>

<style scoped lang="scss">
.top-toolbar {
  width: 100%;
  display: flex;
  flex-direction: column;
  // background: linear-gradient(135deg, #f8f9fa 0%, #ffffff 100%);
  border-bottom: 1px solid $border-color;
}

.toolbar-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 $spacing-md;
}

.toolbar-primary {
  height: $header-height;
  border-bottom: 1px solid rgba($border-color, 0.5);
}

.toolbar-secondary {
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background-color: rgba($bg-secondary, 0.5);
}

.toolbar-left-secondary {
  display: flex;
  align-items: center;
  gap: $spacing-xs;
}

.toolbar-right-secondary {
  display: flex;
  align-items: center;
  gap: $spacing-xs;
}

.toolbar-left {
  display: flex;
  align-items: center;
  gap: $spacing-lg;
}

.toolbar-right {
  display: flex;
  align-items: center;
  gap: $spacing-sm;
}

.preview-controls {
  display: flex;
  align-items: center;
  gap: 8px;
  background-color: rgba($primary-color, 0.05);
  padding: 4px;
  border-radius: $border-radius-md;
  border: 1px solid rgba($primary-color, 0.1);
  margin-right: 8px;
}

.data-index {
  font-size: 13px;
  font-family: monospace;
  color: $primary-color;
  font-weight: 600;
  min-width: 40px;
  text-align: center;
}

.toolbar-title {
  font-size: 16px;
  font-weight: 700;
  color: $text-primary;
  margin: 0;
  letter-spacing: -0.3px;
}

.canvas-info {
  display: flex;
  align-items: center;
  margin-right: $spacing-lg;
}

.info-badge {
  display: flex;
  align-items: center;
  gap: $spacing-xs;
  padding: 6px 12px;
  background-color: rgba($primary-color, 0.08);
  border: 1px solid rgba($primary-color, 0.2);
  border-radius: $border-radius-lg;
  font-size: 13px;
  color: $text-secondary;
  transition: all 0.2s ease;
  cursor: pointer;

  svg {
    flex-shrink: 0;
    color: $primary-color;
  }

  .paper-name {
    font-weight: 600;
    color: $primary-color;
    padding: 0 4px;
  }

  .paper-dimensions {
    font-size: 12px;
    color: $text-tertiary;
    padding-left: 4px;
    border-left: 1px solid rgba($primary-color, 0.2);
  }

  &:hover {
    background-color: rgba($primary-color, 0.12);
    border-color: rgba($primary-color, 0.3);
  }

  &:active {
    transform: scale(0.98);
    background-color: rgba($primary-color, 0.15);
  }
}

// 面板切换按钮
.panel-toggles {
  padding: 0 10px;
  display: flex;
  align-items: center;
  gap: $spacing-xs;
}

.panel-toggle-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  padding: 0;
  background: transparent;
  border: 1px solid transparent;
  border-radius: $border-radius-md;
  color: $text-secondary;
  cursor: pointer;
  transition: all 0.2s ease;

  svg {
    width: 18px;
    height: 18px;
  }

  &:hover {
    background-color: $bg-tertiary;
    color: $text-primary;
  }

  &:active {
    transform: scale(0.95);
  }

  &.active {
    background-color: rgba($primary-color, 0.1);
    border-color: rgba($primary-color, 0.3);
    color: $primary-color;
  }
}

.toolbar-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px;
  background-color: transparent;
  border: 1px solid transparent;
  border-radius: $border-radius-md;
  color: $text-primary;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;

  svg {
    flex-shrink: 0;
    stroke-width: 2;
    width: 16px;
    height: 16px;
  }

  span {
    font-weight: 500;
  }

  &:hover:not(:disabled) {
    background-color: rgba($primary-color, 0.08);
    border-color: rgba($primary-color, 0.15);
    color: $primary-color;
  }

  &:active:not(:disabled) {
    transform: translateY(1px);
    background-color: rgba($primary-color, 0.12);
  }

  &.active {
    background-color: rgba($primary-color, 0.1);
    color: $primary-color;
    border-color: rgba($primary-color, 0.2);
  }

  &:disabled {
    opacity: 0.35;
    cursor: not-allowed;
  }
}

// 仅图标的按钮样式
.icon-only-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  padding: 0;
  background-color: transparent;
  border: 1px solid transparent;
  border-radius: $border-radius-md;
  color: $text-secondary;
  cursor: pointer;
  transition: all 0.2s ease;

  svg {
    width: 16px;
    height: 16px;
    flex-shrink: 0;
  }

  &:hover:not(:disabled) {
    background-color: $bg-tertiary;
    color: $text-primary;
  }

  &:active:not(:disabled) {
    transform: scale(0.95);
  }

  &.active {
    background-color: rgba($primary-color, 0.1);
    border-color: rgba($primary-color, 0.3);
    color: $primary-color;
  }

  &:disabled {
    opacity: 0.35;
    cursor: not-allowed;
  }
}

.auto-save-status {
  display: flex;
  align-items: center;
  gap: $spacing-xs;
  padding: 8px 12px;
  background-color: rgba($bg-secondary, 0.5);
  border-radius: $border-radius-md;
  font-size: 12px;
  color: $text-secondary;
  transition: all 0.2s ease;

  .saved-icon {
    color: #22c55e;
  }

  .saving-icon {
    color: $primary-color;
    animation: spin 1s linear infinite;
  }

  .save-text {
    white-space: nowrap;
    font-weight: 500;
  }

  &.is-saving {
    color: $primary-color;
    background-color: rgba($primary-color, 0.08);
  }
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

.toolbar-divider {
  width: 1px;
  height: 20px;
  background-color: $border-color;
  margin: 0 $spacing-xs;
}

// 文本对齐按钮组
.text-align-group {
  display: flex;
  align-items: center;
  gap: 2px;
}

// 导出格式选择器样式
.export-format-options {
  display: flex;
  flex-direction: column;
  gap: $spacing-md;
}

.format-option {
  display: flex;
  align-items: flex-start;
  gap: $spacing-md;
  padding: $spacing-md;
  border: 2px solid $border-color;
  border-radius: $border-radius-md;
  cursor: pointer;
  transition: all 0.15s ease;

  &:hover {
    border-color: $primary-color;
    background-color: rgba($primary-color, 0.05);
  }

  &:has(input:checked) {
    border-color: $primary-color;
    background-color: rgba($primary-color, 0.1);
    box-shadow: 0 0 0 3px rgba($primary-color, 0.1);
  }

  input[type='radio'] {
    margin-top: 2px;
    width: 18px;
    height: 18px;
    cursor: pointer;
    flex-shrink: 0;
  }
}

.format-option-content {
  display: flex;
  align-items: center;
  gap: $spacing-md;
  flex: 1;

  svg {
    flex-shrink: 0;
    color: $primary-color;
  }
}

.format-title {
  font-size: 14px;
  font-weight: 500;
  color: $text-primary;
  margin-bottom: 2px;
}

.format-desc {
  font-size: 13px;
  color: $text-secondary;
}

// 对话框样式
.dialog-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  backdrop-filter: blur(2px);
}

.dialog-content {
  background-color: $bg-primary;
  border-radius: $border-radius-lg;
  width: 480px;
  max-width: 90vw;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
  animation: dialogSlideIn 0.2s ease-out;
}

@keyframes dialogSlideIn {
  from {
    opacity: 0;
    transform: scale(0.95) translateY(-10px);
  }
  to {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
}

.dialog-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px;
  border-bottom: 1px solid $border-color;

  h2 {
    font-size: 16px;
    font-weight: 600;
    color: $text-primary;
    margin: 0;
  }
}

.close-btn {
  background: none;
  border: none;
  font-size: 24px;
  color: $text-secondary;
  cursor: pointer;
  padding: 0;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: $border-radius-sm;
  transition: all 0.15s ease;

  &:hover {
    background-color: $bg-tertiary;
    color: $text-primary;
  }
}

.dialog-body {
  padding: 20px;
}

.form-group {
  margin-bottom: 16px;

  &:last-child {
    margin-bottom: 0;
  }
}

.form-label {
  display: block;
  font-size: 14px;
  color: $text-secondary;
  margin-bottom: 8px;
  font-weight: 500;
}

.form-select,
.form-input {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid $border-color;
  border-radius: $border-radius-md;
  background-color: $bg-primary;
  color: $text-primary;
  font-size: 14px;
  transition: all 0.15s ease;

  &:focus {
    outline: none;
    border-color: $primary-color;
    box-shadow: 0 0 0 3px rgba($primary-color, 0.1);
  }

  &:hover:not(:disabled) {
    border-color: $border-color-hover;
  }

  &:disabled {
    background-color: $bg-secondary;
    color: $text-tertiary;
    cursor: not-allowed;
  }
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.form-info {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px;
  background-color: rgba($primary-color, 0.05);
  border-radius: $border-radius-md;
  color: $text-secondary;
  font-size: 13px;
  border: 1px solid rgba($primary-color, 0.1);

  svg {
    flex-shrink: 0;
    color: $primary-color;
  }
}

.dialog-footer {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 12px;
  padding: 16px 20px;
  border-top: 1px solid $border-color;
  background-color: $bg-secondary;
  border-radius: 0 0 $border-radius-lg $border-radius-lg;
}

.btn {
  padding: 10px 20px;
  border-radius: $border-radius-md;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s ease;
  border: none;

  &.btn-secondary {
    background-color: $bg-primary;
    color: $text-primary;
    border: 1px solid $border-color;

    &:hover {
      background-color: $bg-tertiary;
      border-color: $border-color-hover;
    }
  }

  &.btn-primary {
    background-color: $primary-color;
    color: #ffffff;

    &:hover {
      background-color: darken($primary-color, 10%);
      box-shadow: 0 2px 8px rgba($primary-color, 0.3);
    }

    &:active {
      transform: translateY(1px);
    }
  }
}
</style>
