<script setup lang="ts">
/**
 * 标尺组件
 * 显示画布的水平标尺和垂直标尺
 */
import { computed, onMounted, watch, toRefs } from 'vue'
import type { Ref } from 'vue'
import { useAppStore } from '@/stores/app'
import { useCanvasRuler } from '@/composables/canvas/useCanvasRuler'

interface Props {
  panelRef: Ref<HTMLElement | undefined>
  onRulerClick: (axis: 'x' | 'y', event: MouseEvent) => void
}

const props = defineProps<Props>()
const { panelRef } = toRefs(props)

const appStore = useAppStore()

// 初始化标尺系统
const { horizontalTicks, verticalTicks, initializeRulerPosition, handleScroll, THICKNESS } =
  useCanvasRuler(panelRef)

/**
 * 初始化标尺位置
 */
const initRuler = () => {
  const container = panelRef.value
  if (container) {
    initializeRulerPosition(container)
  }
}

/**
 * 组件挂载后初始化标尺位置
 */
onMounted(() => {
  initRuler()
})

/**
 * 监听 panelRef 变化，当 ref 可用时重新初始化
 */
watch(
  panelRef,
  (newVal) => {
    if (newVal) {
      initRuler()
    }
  },
  { immediate: true }
)

// 向父组件暴露滚动处理函数
defineExpose({
  handleScroll,
})
</script>

<template>
  <div
    v-if="appStore.showRuler"
    class="ruler-corner"
    :style="{ width: `${THICKNESS}px`, height: `${THICKNESS}px` }"
  />

  <!-- 水平标尺 -->
  <div
    v-if="appStore.showRuler"
    class="ruler ruler-x"
    :style="{ left: `${THICKNESS}px`, height: `${THICKNESS}px` }"
    @mousedown.prevent="onRulerClick('x', $event)"
  >
    <div
      v-for="tick in horizontalTicks"
      :key="`x-${tick.label || ''}-${tick.pos}`"
      class="ruler-tick"
      :class="{ major: tick.isMajor }"
      :style="{ left: `${tick.pos}px` }"
    >
      <span v-if="tick.label" class="ruler-label">{{ tick.label }}</span>
    </div>
  </div>

  <!-- 垂直标尺 -->
  <div
    v-if="appStore.showRuler"
    class="ruler ruler-y"
    :style="{ top: `${THICKNESS}px`, width: `${THICKNESS}px` }"
    @mousedown.prevent="onRulerClick('y', $event)"
  >
    <div
      v-for="tick in verticalTicks"
      :key="`y-${tick.label || ''}-${tick.pos}`"
      class="ruler-tick"
      :class="{ major: tick.isMajor }"
      :style="{ top: `${tick.pos}px` }"
    >
      <span v-if="tick.label" class="ruler-label">{{ tick.label }}</span>
    </div>
  </div>
</template>

<style scoped lang="scss">
/**
 * 标尺样式
 */

// 标尺角落（左上角的方块）
.ruler-corner {
  position: absolute;
  top: 0;
  left: 0;
  width: 20px;
  height: 20px;
  background: #f0f0f0;
  border: 1px solid #d0d0d0;
  border-top: none;
  border-left: none;
  z-index: 10;
}

// 标尺基础样式
.ruler {
  position: absolute;
  background: #f0f0f0;
  border: 1px solid #d0d0d0;
  z-index: 10;
  user-select: none;

  // 水平标尺（顶部）
  &.ruler-x {
    top: 0;
    left: 20px;
    right: 0;
    height: 20px;
    border-top: none;
    border-left: none;
    cursor: crosshair;
  }

  // 垂直标尺（左侧）
  &.ruler-y {
    top: 20px;
    left: 0;
    bottom: 0;
    width: 20px;
    border-top: none;
    border-left: none;
    cursor: crosshair;
  }
}

// 标尺刻度
.ruler-x .ruler-tick {
  position: absolute;
  bottom: 0;
  width: 1px;
  height: 7px;
  background-color: #d0d0d0;
  pointer-events: none;
}

.ruler-x .ruler-tick.major {
  height: 100%;
}

.ruler-y .ruler-tick {
  position: absolute;
  right: 0;
  height: 1px;
  width: 7px;
  background-color: #d0d0d0;
  pointer-events: none;
}

.ruler-y .ruler-tick.major {
  width: 100%;
}

// 标尺刻度标签
.ruler-label {
  position: absolute;
  font-size: 10px;
  color: #666;
  pointer-events: none;

  .ruler-x & {
    top: 2px;
    left: 2px;
  }

  .ruler-y & {
    top: 0;
    left: 2px;
    transform: rotate(-90deg);
    transform-origin: left top;
  }
}
</style>
