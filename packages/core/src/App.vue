<script setup lang="ts">
/**
 * 应用根组件
 * 负责渲染路由视图和全局布局
 */
import { RouterView } from 'vue-router'
</script>

<template>
  <div class="app-container">
    <RouterView />
  </div>
</template>

<style scoped>
.app-container {
  width: 100%;
  height: 100vh;
  overflow: hidden;
}
</style>
