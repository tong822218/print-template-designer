<script setup lang="ts">
/**
 * 智能辅助线组件
 * 在拖拽元素时显示与其他元素的对齐辅助线
 */
import type { SmartGuideLine } from '@core/composables/canvas/useSmartGuides'

interface Props {
  guides: SmartGuideLine[]
}

defineProps<Props>()
</script>

<template>
  <template v-if="guides.length > 0">
    <!-- 垂直辅助线 (X轴对齐) -->
    <div
      v-for="(guide, index) in guides.filter(g => g.axis === 'x')"
      :key="`v-guide-${index}`"
      class="smart-guide smart-guide-v"
      :style="{
        left: `${guide.position}px`,
      }"
    />

    <!-- 水平辅助线 (Y轴对齐) -->
    <div
      v-for="(guide, index) in guides.filter(g => g.axis === 'y')"
      :key="`h-guide-${index}`"
      class="smart-guide smart-guide-h"
      :style="{
        top: `${guide.position}px`,
      }"
    />
  </template>
</template>

<style scoped lang="scss">
.smart-guide {
  position: absolute;
  pointer-events: none;
  z-index: 100;
}

// 垂直辅助线
.smart-guide-v {
  top: 0;
  bottom: 0;
  width: 1px;
  background: linear-gradient(
    to bottom,
    transparent 0%,
    #f59e0b 10%,
    #f59e0b 90%,
    transparent 100%
  );
}

// 水平辅助线
.smart-guide-h {
  left: 0;
  right: 0;
  height: 1px;
  background: linear-gradient(
    to right,
    transparent 0%,
    #f59e0b 10%,
    #f59e0b 90%,
    transparent 100%
  );
}
</style>
