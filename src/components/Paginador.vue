<script setup>
const props = defineProps({
  page: { type: Number, required: true },
  limit: { type: Number, required: true },
  total: { type: Number, required: true },
})
const emit = defineEmits(['cambiar'])

function totalPaginas() {
  return Math.max(1, Math.ceil(props.total / props.limit))
}
</script>

<template>
  <div v-if="total > limit" class="paginador">
    <button class="btn btn-ghost" :disabled="page <= 1" @click="emit('cambiar', page - 1)">Anterior</button>
    <span>Página {{ page }} de {{ totalPaginas() }} · {{ total }} resultados</span>
    <button class="btn btn-ghost" :disabled="page >= totalPaginas()" @click="emit('cambiar', page + 1)">Siguiente</button>
  </div>
</template>

<style scoped>
.paginador {
  display: flex;
  align-items: center;
  gap: 16px;
  justify-content: center;
  margin: 32px 0;
  color: var(--color-ink-soft);
  font-size: 0.9rem;
}
</style>
