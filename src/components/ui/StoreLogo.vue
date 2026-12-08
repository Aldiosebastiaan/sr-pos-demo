<script setup>
defineProps({ size: { type: Number, default: 36 } })
</script>

<template>
  <img
    src="/logo.png"
    alt="Logo SUMBER REJEKI"
    :width="size"
    :height="size"
    class="block shrink-0 rounded-full object-cover"
    :style="{ width: `${size}px`, height: `${size}px` }"
  />
</template>
