<script setup lang="ts">
import { Designer } from '@print-designer/core'
</script>

<template>
  <div class="playground-container">
    <Designer />
  </div>
</template>

<style>
body {
  margin: 0;
  padding: 0;
}
.playground-container {
  width: 100vw;
  height: 100vh;
}
</style>
