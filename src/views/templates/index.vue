<script setup lang="ts">
/**
 * 模板管理视图
 * 管理、预览、导入、导出模板
 */
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useTemplatesStore, type TemplateMetadata } from '@/stores/templates'

const router = useRouter()
const templatesStore = useTemplatesStore()

/**
 * 对话框状态
 */
const showSaveDialog = ref(false)
const showRenameDialog = ref(false)
const showDeleteDialog = ref(false)
const newTemplateName = ref('')
const selectedTemplate = ref<TemplateMetadata | null>(null)

/**
 * 导入文件输入
 */
const fileInputRef = ref<HTMLInputElement>()

/**
 * 加载中状态
 */
const isLoading = computed(() => templatesStore.isLoading)

/**
 * 模板列表
 */
const templates = computed(() => templatesStore.templates)

/**
 * 返回设计器
 */
const goBack = () => {
  router.push('/designer')
}

/**
 * 显示保存对话框
 */
const openSaveDialog = () => {
  newTemplateName.value = `模板 ${new Date().toLocaleString()}`
  showSaveDialog.value = true
}

/**
 * 保存当前画布为模板
 */
const saveTemplate = async () => {
  if (!newTemplateName.value.trim()) {
    alert('请输入模板名称')
    return
  }

  try {
    await templatesStore.saveTemplate(newTemplateName.value.trim())
    showSaveDialog.value = false
    newTemplateName.value = ''
    alert('保存成功！')
  } catch (error: any) {
    alert(error.message || '保存失败')
  }
}

/**
 * 加载模板
 */
const loadTemplate = async (id: string) => {
  try {
    await templatesStore.loadTemplate(id)
    router.push('/designer')
  } catch (error: any) {
    alert(error.message || '加载失败')
  }
}

/**
 * 显示重命名对话框
 */
const openRenameDialog = (template: TemplateMetadata) => {
  selectedTemplate.value = template
  newTemplateName.value = template.name
  showRenameDialog.value = true
}

/**
 * 重命名模板
 */
const renameTemplate = async () => {
  if (!selectedTemplate.value || !newTemplateName.value.trim()) {
    alert('请输入模板名称')
    return
  }

  try {
    await templatesStore.updateTemplate(
      selectedTemplate.value.id,
      newTemplateName.value.trim()
    )
    showRenameDialog.value = false
    selectedTemplate.value = null
    newTemplateName.value = ''
    alert('重命名成功！')
  } catch (error: any) {
    alert(error.message || '重命名失败')
  }
}

/**
 * 显示删除确认对话框
 */
const openDeleteDialog = (template: TemplateMetadata) => {
  selectedTemplate.value = template
  showDeleteDialog.value = true
}

/**
 * 删除模板
 */
const deleteTemplate = async () => {
  if (!selectedTemplate.value) return

  try {
    await templatesStore.deleteTemplate(selectedTemplate.value.id)
    showDeleteDialog.value = false
    selectedTemplate.value = null
    alert('删除成功！')
  } catch (error: any) {
    alert(error.message || '删除失败')
  }
}

/**
 * 导出模板
 */
const exportTemplate = (id: string) => {
  try {
    templatesStore.exportTemplate(id)
  } catch (error: any) {
    alert(error.message || '导出失败')
  }
}

/**
 * 触发文件选择
 */
const triggerFileSelect = () => {
  fileInputRef.value?.click()
}

/**
 * 处理文件选择
 */
const handleFileSelect = async (event: Event) => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  if (!file) return

  try {
    await templatesStore.importTemplate(file)
    alert('导入成功！')
    // 清空输入以允许再次选择同一文件
    target.value = ''
  } catch (error: any) {
    alert(error.message || '导入失败')
  }
}

/**
 * 格式化日期
 */
const formatDate = (dateString: string) => {
  const date = new Date(dateString)
  return date.toLocaleString()
}

// 初始化
onMounted(async () => {
  try {
    await templatesStore.fetchTemplatesList({ page: 1, pageSize: 20 })
  } catch (error) {
    console.error('加载模板列表失败:', error)
  }
})
</script>

<template>
  <div class="templates-container">
    <!-- 工具栏 -->
    <div class="templates-toolbar">
      <button class="toolbar-btn"
@click="goBack" title="返回">
        <svg viewBox="0 0 24 24"
fill="none" stroke="currentColor" stroke-width="2">
          <path d="M19 12H5M12 19l-7-7 7-7" />
        </svg>
        返回
      </button>

      <div class="toolbar-spacer" />

      <button class="toolbar-btn"
@click="triggerFileSelect" title="导入模板">
        <svg viewBox="0 0 24 24"
fill="none" stroke="currentColor" stroke-width="2">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="17 8 12 3 7 8" />
          <line
x1="12" y1="3" x2="12" y2="15" />
        </svg>
        导入
      </button>
      <input
        ref="fileInputRef"
        type="file"
        accept=".json"
        style="display: none"
        @change="handleFileSelect"
      />

      <button class="toolbar-btn primary"
@click="openSaveDialog" title="保存为模板">
        <svg viewBox="0 0 24 24"
fill="none" stroke="currentColor" stroke-width="2">
          <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
          <polyline points="17 21 17 13 7 13 7 21" />
          <polyline points="7 3 7 8 15 8" />
        </svg>
        保存当前为模板
      </button>
    </div>

    <!-- 模板列表 -->
    <div class="templates-content">
      <div v-if="isLoading"
class="loading-state">
        <p>加载中...</p>
      </div>

      <div v-else-if="templates.length === 0"
class="empty-state">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.5"
          width="64"
          height="64"
        >
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <line
x1="16" y1="13" x2="8" y2="13" />
          <line
x1="16" y1="17" x2="8" y2="17" />
          <polyline points="10 9 9 9 8 9" />
        </svg>
        <p>暂无模板</p>
        <p class="empty-hint">保存当前设计为模板，或导入已有模板</p>
      </div>

      <div v-else
class="templates-grid">
        <div v-for="template in templates" :key="template.id" class="template-card">
          <!-- 模板预览（占位符） -->
          <div class="template-preview">
            <svg viewBox="0 0 24 24"
fill="none" stroke="currentColor" stroke-width="1">
              <rect
x="3" y="3" width="18" height="18" rx="2" ry="2" />
              <line
x1="3" y1="9" x2="21" y2="9" />
              <line
x1="9" y1="21" x2="9" y2="9" />
            </svg>
          </div>

          <!-- 模板信息 -->
          <div class="template-info">
            <div class="template-name"
:title="template.name">
              {{ template.name }}
            </div>
            <div class="template-date">创建于 {{ formatDate(template.createdAt) }}</div>
          </div>

          <!-- 模板操作 -->
          <div class="template-actions">
            <button class="action-btn primary"
@click="loadTemplate(template.id)" title="加载模板">
              <svg viewBox="0 0 24 24"
fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="9 11 12 14 22 4" />
                <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
              </svg>
              加载
            </button>

            <button class="action-btn"
@click="exportTemplate(template.id)" title="导出模板">
              <svg viewBox="0 0 24 24"
fill="none" stroke="currentColor" stroke-width="2">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line
x1="12" y1="15" x2="12" y2="3" />
              </svg>
            </button>

            <button class="action-btn"
@click="openRenameDialog(template)" title="重命名">
              <svg viewBox="0 0 24 24"
fill="none" stroke="currentColor" stroke-width="2">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
              </svg>
            </button>

            <button class="action-btn danger"
@click="openDeleteDialog(template)" title="删除">
              <svg viewBox="0 0 24 24"
fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="3 6 5 6 21 6" />
                <path
                  d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- 保存对话框 -->
    <Teleport to="body">
      <div v-if="showSaveDialog"
class="dialog-overlay" @click.self="showSaveDialog = false">
        <div class="dialog-content">
          <div class="dialog-header">
            <h2>保存为模板</h2>
            <button
class="close-btn" @click="showSaveDialog = false">×</button>
          </div>
          <div class="dialog-body">
            <div class="form-group">
              <label class="form-label">模板名称</label>
              <input
                v-model="newTemplateName"
                type="text"
                class="form-input"
                placeholder="输入模板名称"
                @keyup.enter="saveTemplate"
              />
            </div>
          </div>
          <div class="dialog-footer">
            <button
class="dialog-btn" @click="showSaveDialog = false">取消</button>
            <button
class="dialog-btn primary" @click="saveTemplate">保存</button>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- 重命名对话框 -->
    <Teleport to="body">
      <div v-if="showRenameDialog"
class="dialog-overlay" @click.self="showRenameDialog = false">
        <div class="dialog-content">
          <div class="dialog-header">
            <h2>重命名模板</h2>
            <button
class="close-btn" @click="showRenameDialog = false">×</button>
          </div>
          <div class="dialog-body">
            <div class="form-group">
              <label class="form-label">新名称</label>
              <input
                v-model="newTemplateName"
                type="text"
                class="form-input"
                placeholder="输入新名称"
                @keyup.enter="renameTemplate"
              />
            </div>
          </div>
          <div class="dialog-footer">
            <button
class="dialog-btn" @click="showRenameDialog = false">取消</button>
            <button
class="dialog-btn primary" @click="renameTemplate">确定</button>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- 删除确认对话框 -->
    <Teleport to="body">
      <div v-if="showDeleteDialog"
class="dialog-overlay" @click.self="showDeleteDialog = false">
        <div class="dialog-content">
          <div class="dialog-header">
            <h2>确认删除</h2>
            <button
class="close-btn" @click="showDeleteDialog = false">×</button>
          </div>
          <div class="dialog-body">
            <p>确定要删除模板「{{ selectedTemplate?.name }}」吗？</p>
            <p class="text-warning">此操作不可恢复。</p>
          </div>
          <div class="dialog-footer">
            <button
class="dialog-btn" @click="showDeleteDialog = false">取消</button>
            <button
class="dialog-btn danger" @click="deleteTemplate">删除</button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<style scoped lang="scss">
.templates-container {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  background-color: $bg-tertiary;
}

.templates-toolbar {
  height: $header-height;
  background-color: $bg-primary;
  border-bottom: 1px solid $border-color;
  display: flex;
  align-items: center;
  padding: 0 $spacing-md;
  gap: $spacing-sm;
}

.toolbar-spacer {
  flex: 1;
}

.toolbar-btn {
  display: flex;
  align-items: center;
  gap: $spacing-xs;
  padding: $spacing-xs $spacing-sm;
  background-color: transparent;
  border: 1px solid $border-color;
  border-radius: $border-radius-sm;
  cursor: pointer;
  font-size: 13px;
  font-weight: 500;
  color: $text-primary;
  transition: all 0.15s ease;

  svg {
    width: 16px;
    height: 16px;
  }

  &:hover {
    background-color: $bg-secondary;
    border-color: $primary-color;
    color: $primary-color;
  }

  &:active {
    transform: scale(0.98);
  }

  &.primary {
    background-color: $primary-color;
    border-color: $primary-color;
    color: white;

    &:hover {
      background-color: darken($primary-color, 10%);
      border-color: darken($primary-color, 10%);
      color: white;
    }
  }
}

.templates-content {
  flex: 1;
  overflow-y: auto;
  padding: $spacing-xl;
}

.loading-state,
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: $spacing-md;
  color: $text-secondary;
  height: 100%;

  svg {
    width: 64px;
    height: 64px;
    opacity: 0.5;
  }

  p {
    margin: 0;
    font-size: 16px;
  }

  .empty-hint {
    font-size: 14px;
    opacity: 0.7;
  }
}

.templates-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: $spacing-lg;
}

.template-card {
  background-color: $bg-primary;
  border: 1px solid $border-color;
  border-radius: $border-radius-md;
  overflow: hidden;
  transition: all 0.15s ease;

  &:hover {
    box-shadow: $shadow-md;
    transform: translateY(-2px);
  }
}

.template-preview {
  height: 160px;
  background-color: $bg-secondary;
  display: flex;
  align-items: center;
  justify-content: center;
  color: $text-secondary;
  border-bottom: 1px solid $border-color;

  svg {
    width: 48px;
    height: 48px;
  }
}

.template-info {
  padding: $spacing-md;
}

.template-name {
  font-size: 14px;
  font-weight: 600;
  color: $text-primary;
  margin-bottom: $spacing-xs;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.template-date {
  font-size: 12px;
  color: $text-secondary;
}

.template-actions {
  display: flex;
  gap: $spacing-xs;
  padding: $spacing-md;
  padding-top: 0;
}

.action-btn {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: $spacing-xs;
  padding: $spacing-xs $spacing-sm;
  background-color: transparent;
  border: 1px solid $border-color;
  border-radius: $border-radius-sm;
  cursor: pointer;
  font-size: 12px;
  color: $text-secondary;
  transition: all 0.15s ease;

  svg {
    width: 14px;
    height: 14px;
  }

  &:hover {
    background-color: $bg-secondary;
    color: $text-primary;
  }

  &.primary {
    background-color: $primary-color;
    border-color: $primary-color;
    color: white;

    &:hover {
      background-color: darken($primary-color, 10%);
    }
  }

  &.danger:hover {
    background-color: #ef4444;
    border-color: #ef4444;
    color: white;
  }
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
}

.dialog-content {
  background-color: $bg-primary;
  border-radius: $border-radius-md;
  box-shadow: $shadow-lg;
  width: 90%;
  max-width: 400px;
}

.dialog-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: $spacing-md;
  border-bottom: 1px solid $border-color;

  h2 {
    margin: 0;
    font-size: 16px;
    font-weight: 600;
    color: $text-primary;
  }

  .close-btn {
    background: none;
    border: none;
    font-size: 24px;
    color: $text-secondary;
    cursor: pointer;
    padding: 0;
    width: 24px;
    height: 24px;
    display: flex;
    align-items: center;
    justify-content: center;

    &:hover {
      color: $text-primary;
    }
  }
}

.dialog-body {
  padding: $spacing-md;

  p {
    margin: 0 0 $spacing-sm 0;
    font-size: 14px;
    color: $text-primary;
  }

  .text-warning {
    color: #ef4444;
    font-size: 13px;
  }
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: $spacing-sm;
  padding: $spacing-md;
  border-top: 1px solid $border-color;
}

.form-group {
  margin-bottom: $spacing-md;
}

.form-label {
  display: block;
  margin-bottom: $spacing-xs;
  font-size: 13px;
  font-weight: 500;
  color: $text-primary;
}

.form-input {
  width: 100%;
  padding: $spacing-xs $spacing-sm;
  border: 1px solid $border-color;
  border-radius: $border-radius-sm;
  font-size: 14px;
  color: $text-primary;
  background-color: $bg-primary;

  &:focus {
    outline: none;
    border-color: $primary-color;
  }
}

.dialog-btn {
  padding: $spacing-xs $spacing-md;
  border: 1px solid $border-color;
  border-radius: $border-radius-sm;
  background-color: transparent;
  font-size: 13px;
  font-weight: 500;
  color: $text-primary;
  cursor: pointer;
  transition: all 0.15s ease;

  &:hover {
    background-color: $bg-secondary;
  }

  &.primary {
    background-color: $primary-color;
    border-color: $primary-color;
    color: white;

    &:hover {
      background-color: darken($primary-color, 10%);
    }
  }

  &.danger {
    background-color: #ef4444;
    border-color: #ef4444;
    color: white;

    &:hover {
      background-color: #dc2626;
    }
  }
}
</style>
