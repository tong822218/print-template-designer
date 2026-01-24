<script setup lang="ts">
/**
 * SVG 图标组件
 * 统一管理 SVG 图标的使用
 */
import { computed } from 'vue'
import { getIcon } from '@core/utils/icons'

interface Props {
  /** 图标名称 */
  name: string
  /** 图标大小（像素） */
  size?: number
  /** 图标颜色 */
  color?: string
  /** 是否描边风格 */
  stroke?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  size: 16,
  color: 'currentColor',
  stroke: true,
})

/**
 * 获取图标数据
 */
const icon = computed(() => getIcon(props.name))

/**
 * 是否找到图标
 */
const exists = computed(() => !!icon.value)

/**
 * 是否为填充型图标
 */
const isFillIcon = computed(() => icon.value?.fill ?? false)

/**
 * SVG 内容
 */
const svgContent = computed(() => {
  if (!icon.value) return ''

  return icon.value.content
})
</script>

<template>
  <span v-if="exists" class="svg-icon" :style="{ width: `${size}px`, height: `${size}px` }">
    <svg
      :viewBox="icon!.viewBox || '0 0 24 24'"
      :fill="isFillIcon ? color : stroke ? 'none' : color"
      :stroke="isFillIcon ? 'none' : stroke ? color : 'none'"
      :stroke-width="isFillIcon ? 0 : stroke ? 2 : 0"
      :width="size"
      :height="size"
    >
      <g v-html="svgContent"></g>
    </svg>
  </span>
  <span v-else class="svg-icon svg-icon--missing">?</span>
</template>

<style scoped>
.svg-icon {
  display: inline-block;
  flex-shrink: 0;
  line-height: 1;
}

.svg-icon svg {
  display: block;
  width: 100%;
  height: 100%;
}

.svg-icon--missing {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: #999;
  font-weight: bold;
}
</style>
