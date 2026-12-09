<script setup>
defineProps({
  error: { type: Object, default: null },
})
</script>

<template>
  <div v-if="error" class="alert danger" role="alert">
    <p style="margin: 0 0 4px; font-weight: 600;">{{ error.mensaje }}</p>
    <ul v-if="error.detalles?.length" style="margin: 6px 0 0; padding-left: 18px;">
      <li v-for="(d, i) in error.detalles" :key="i">{{ d.campo }}: {{ d.mensaje }}</li>
    </ul>
  </div>
</template>
