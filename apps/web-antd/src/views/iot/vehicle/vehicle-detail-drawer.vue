<script lang="ts" setup>
import type { Vehicle } from '#/api/iot/vehicle/model';

import { ref } from 'vue';

import dayjs from 'dayjs';

import { useVbenDrawer, useVbenModal, VbenButton } from '@vben/common-ui';

import { CopyOutlined } from '@ant-design/icons-vue';
import { Descriptions, DescriptionsItem, Tag, Button } from 'ant-design-vue';
import { gps84_To_gcj02 } from '@vuemap/vue-amap'
import { useClipboard } from '@vueuse/core';
const { text, isSupported, copy } = useClipboard();

const zoom = ref(16);
const center = ref([121.599_96, 31.197_646]);
const map = ref(null);
const currentVehicle = ref<null | Vehicle>(null);

const componentMarker = ref({
  position: [121.527_328_5, 31.213_150_58],
  visible: true,
  draggable: false,
});

const init = (o: any) => {
  map.value = o;
};

const [BasicDrawer, drawerApi] = useVbenDrawer({
  destroyOnClose: true,
  async onOpenChange(isOpen) {
    const { vehicle } = drawerApi.getData() as { vehicle?: null | Vehicle };
    currentVehicle.value = vehicle;
    await addVehicleMarker(
      vehicle?.latestLng ?? 121.599_96,
      vehicle?.latestLat ?? 31.197_646,
    );
  },
});

async function addVehicleMarker(lon: number, lat: number) {
  const gcj02 = gps84_To_gcj02(Number.parseFloat(lon), Number.parseFloat(lat));
  center.value = [gcj02.lng, gcj02.lat];
  componentMarker.value.position = [gcj02.lng, gcj02.lat];
}
</script>

<template>
  <BasicDrawer class="w-full">
    <div class="min-h-screen p-1 md:p-1">
      <!-- 主容器，带有适当的最大宽度和居中对齐 -->
      <div class="overflow-hidden bg-white shadow-md">
        <!-- 双栏布局容器 -->
        <div class="flex min-h-[calc(100vh-3rem)] flex-col md:flex-row">
          <!-- 左侧栏 - 占70%宽度 -->
          <div class="w-full overflow-auto p-2 md:w-[70%]">
            <div style="height: 100%; width: 100%">
              <ElAmap :center="center" :zoom="zoom" @init="init">
                <el-amap-layer-satellite />
                <el-amap-marker
                  :position="componentMarker.position"
                  :visible="componentMarker.visible"
                  :draggable="componentMarker.draggable"
                />
              </ElAmap>
            </div>
          </div>

          <!-- 分隔线 - 仅在中等及以上屏幕显示 -->
          <div class="hidden w-px bg-gray-200 md:block"></div>

          <!-- 右侧栏 - 占30%宽度 -->
          <div
            class="w-full overflow-auto border-t border-gray-200 bg-gray-50 p-2 md:w-[30%] md:border-t-0"
          >
            <h2 class="mb-4 text-2xl font-bold text-gray-800">载具详细信息</h2>
            <Descriptions size="small" :column="1" bordered>
              <DescriptionsItem label="唯一识别号">
                {{ currentVehicle?.mmsi }}
              </DescriptionsItem>
              <DescriptionsItem label="载具类型">
                {{ currentVehicle?.modelName }}
              </DescriptionsItem>
              <DescriptionsItem label="有效状态">
                <Tag :color="currentVehicle?.status === '0' ? 'green' : 'red'">
                  {{ currentVehicle?.status === '0' ? '启用' : '禁用' }}
                </Tag>
              </DescriptionsItem>
              <DescriptionsItem label="在线状态">
                <Tag :color="currentVehicle?.onLine === '0' ? 'green' : 'red'">
                  {{ currentVehicle?.onLine === '0' ? '在线' : '离线' }}
                </Tag>
              </DescriptionsItem>
              <DescriptionsItem label="EMQX API KEY">
                {{ currentVehicle?.apiKey }}
                <a-button size="small" @click="copy(currentVehicle?.apiKey)">
                  <template #icon>
                    <CopyOutlined />
                  </template>
                </a-button>
              </DescriptionsItem>
              <DescriptionsItem label="EMQX SECRET KEY">
                {{ currentVehicle?.secretKey }}
                <a-button
                  size="small"
                  v-if="currentVehicle?.secretKey"
                  @click="copy(currentVehicle?.secretKey)"
                >
                  <template #icon>
                    <CopyOutlined />
                  </template>
                </a-button>
              </DescriptionsItem>
              <DescriptionsItem label="最新经度">
                {{ currentVehicle?.latestLng }}
              </DescriptionsItem>
              <DescriptionsItem label="最新纬度">
                {{ currentVehicle?.latestLat }}
              </DescriptionsItem>
              <DescriptionsItem label="最新位置时间">
                {{
                  dayjs(currentVehicle?.latestUpdate).format(
                    'YYYY-MM-DD HH:mm:ss:SSS',
                  )
                }}
              </DescriptionsItem>
              <DescriptionsItem label="生产日期">
                {{ currentVehicle?.productionTime }}
              </DescriptionsItem>
              <DescriptionsItem label="有效期开始">
                {{ currentVehicle?.validTimeStart }}
              </DescriptionsItem>
              <DescriptionsItem label="有效期结束">
                {{ currentVehicle?.validTimeEnd }}
              </DescriptionsItem>
              <DescriptionsItem label="剩余有效时间">
                {{
                  dayjs(currentVehicle?.validTimeEnd).diff(
                    dayjs(),
                    'day',
                    true,
                  ) > 0
                    ? `${Math.ceil(
                        dayjs(currentVehicle?.validTimeEnd).diff(
                          dayjs(),
                          'day',
                          true,
                        ),
                      )} 天`
                    : '已过期'
                }}
              </DescriptionsItem>
              <DescriptionsItem label="备注">
                {{ currentVehicle?.remark || '-' }}
              </DescriptionsItem>
            </Descriptions>
          </div>
        </div>
      </div>
    </div>
  </BasicDrawer>
</template>

<style scoped>
/* 可以添加额外的样式 */
/* 这里使用了Tailwind CSS大部分样式，仅保留必要的组件样式 */
.overflow-auto {
  scrollbar-width: thin;
  scrollbar-color: rgba(156, 163, 175, 0.5) transparent;
}

.overflow-auto::-webkit-scrollbar {
  width: 6px;
}

.overflow-auto::-webkit-scrollbar-thumb {
  background-color: rgba(156, 163, 175, 0.5);
  border-radius: 3px;
}
</style>
