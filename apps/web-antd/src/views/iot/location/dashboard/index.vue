<script lang="ts" setup>
import { ref } from 'vue';

import { ElAmap } from '@vuemap/vue-amap';

const zoom = ref(12);
const center = ref([121.599_96, 31.197_646]);
const map = ref(null);

const init = (o: any) => {
  map.value = o;
};
</script>

<template>
  <div style="height: 100%; width: 100%">
    <ElAmap :center="center" :zoom="zoom" @init="init">
      <el-amap-layer-satellite />
    </ElAmap>
  </div>
</template>

<style></style>
