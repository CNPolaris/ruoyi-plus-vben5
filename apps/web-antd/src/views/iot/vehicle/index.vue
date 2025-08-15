<script setup lang="ts">
import type { VbenFormProps } from '@vben/common-ui';

import type { VxeGridProps } from '#/adapter/vxe-table';
import type { PageQuery } from '#/api/common';
import type { Vehicle } from '#/api/iot/vehicle/model';

import { computed } from 'vue';

import { useAccess } from '@vben/access';
import { Page, useVbenDrawer } from '@vben/common-ui';
import { getVxePopupContainer } from '@vben/utils';

import { Modal, Popconfirm, Space } from 'ant-design-vue';

import { useVbenVxeGrid, vxeCheckboxChecked } from '#/adapter/vxe-table';
import {
  vehicleDeny,
  vehicleList,
  vehicleRemove,
  vehicleStatusChange,
} from '#/api/iot/vehicle';
import { TableSwitch } from '#/components/table';

import { useRouter } from 'vue-router';
import { columns, querySchema } from './data';
import vehicleDrawer from './vehicle-drawer.vue';
import vehicleDetailDrawer from './vehicle-detail-drawer.vue';

const { hasAccessByCodes, hasAccessByRoles } = useAccess();

const isSuperAdmin = computed(() => {
  return hasAccessByRoles(['superadmin']);
});

const router = useRouter();

const formOptions: VbenFormProps = {
  commonConfig: {
    labelWidth: 80,
    componentProps: {
      allowClear: true,
    },
  },
  schema: querySchema(),
  wrapperClass: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
  handleReset: async () => {
    const { formApi, reload } = tableApi;
    await formApi.resetForm();
    const formValues = formApi.form.values;
    formApi.setLatestSubmissionValues(formValues);
    await reload(formValues);
  },
};

const gridOptions: VxeGridProps = {
  checkboxConfig: {
    // 高亮
    highlight: true,
    // 翻页时保留选中状态
    reserve: true,
    // 点击行选中
    // trigger: 'row',
    checkMethod: ({ row }) => row?.id !== 1,
  },
  columns,
  height: 'auto',
  keepSource: true,
  pagerConfig: {},
  proxyConfig: {
    ajax: {
      query: async ({ page }, formValues = {}) => {
        return await vehicleList({
          pageNum: page.currentPage,
          pageSize: page.pageSize,
          ...formValues,
        });
      },
    },
  },
  rowConfig: {
    keyField: 'id',
    isHover: true,
  },
  id: 'business-vehicle-index',
};

const [BasicTable, tableApi] = useVbenVxeGrid<Vehicle, PageQuery>({
  formOptions,
  gridOptions,
});

const [VehicleDrawer, drawerApi] = useVbenDrawer({
  connectedComponent: vehicleDrawer,
});

const [VehicleDetailDrawer, vehicleDetailDrawerApi] = useVbenDrawer({
  connectedComponent: vehicleDetailDrawer,
});

async function handleDelete(row: any) {
  await vehicleRemove([row.id]);
  // 重新加载
  await tableApi.query();
}

function handleAdd() {
  drawerApi.setData({});
  drawerApi.open();
}

function handleDownloadExcel() {}

function handleMultiDelete() {
  const rows = tableApi.grid.getCheckboxRecords();
  const ids = rows.map((row: Vehicle) => row.id);
  Modal.confirm({
    title: '提示',
    okType: 'danger',
    content: `确认删除选中的${ids.length}条记录吗？`,
    onOk: async () => {
      await vehicleRemove(ids);
      await tableApi.query();
    },
  });
}

async function handleEdit(row: any) {}

async function handleDetail(row: any) {
  vehicleDetailDrawerApi.setData({ vehicle: row });
  vehicleDetailDrawerApi.open();
}
async function handleForceOffline(row: any) {
  await vehicleDeny(row.mmsi);
  await tableApi.query();
}

function handleToLocation(row: any) {
  router.push({
    path: '/iot/vehicle/location',
    query: {
      id: row.id,
      mmsi: row.mmsi,
    },
  });
}
</script>

<template>
  <Page :auto-content-height="true">
    <BasicTable table-title="载具列表">
      <template #toolbar-tools>
        <Space>
          <a-button
            v-access:code="['iot:vehicle:export']"
            @click="handleDownloadExcel"
          >
            {{ $t('pages.common.export') }}
          </a-button>
          <a-button
            :disabled="!vxeCheckboxChecked(tableApi)"
            danger
            type="primary"
            v-access:code="['iot:vehicle:remove']"
            @click="handleMultiDelete"
          >
            {{ $t('pages.common.delete') }}
          </a-button>
          <a-button
            type="primary"
            v-access:code="['iot:vehicle:add']"
            @click="handleAdd"
          >
            {{ $t('pages.common.add') }}
          </a-button>
        </Space>
      </template>
      <template #status="{ row }">
        <TableSwitch
          v-model:value="row.status"
          :api="() => vehicleStatusChange(row)"
          :disabled="!isSuperAdmin"
          @reload="() => tableApi.query()"
        />
      </template>
      <template #action="{ row }">
        <Space v-if="row.id !== 1">
          <ghost-button
            v-access:code="['iot:vehicle:list']"
            placement="right"
            @click="handleToLocation(row)"
          >
            轨迹
          </ghost-button>
          <ghost-button
            v-access:code="['iot:vehicle:edit']"
            @click="handleDetail(row)"
          >
            {{ $t('pages.common.info') }}
          </ghost-button>
          <Popconfirm
            :get-popup-container="getVxePopupContainer"
            :title="`确认踢除下线[${row.mmsi}]?`"
            placement="left"
            @confirm="handleForceOffline(row)"
          >
            <ghost-button danger v-if="row.onLine !== `1`"> 踢除 </ghost-button>
          </Popconfirm>
          <ghost-button
            v-access:code="['iot:vehicle:edit']"
            @click="handleEdit(row)"
          >
            {{ $t('pages.common.edit') }}
          </ghost-button>
          <Popconfirm
            :get-popup-container="getVxePopupContainer"
            placement="left"
            title="确认删除？"
            @confirm="handleDelete(row)"
          >
            <ghost-button
              danger
              v-access:code="['iot:vehicle:remove']"
              @click.stop=""
            >
              {{ $t('pages.common.delete') }}
            </ghost-button>
          </Popconfirm>
        </Space>
      </template>
    </BasicTable>
    <VehicleDrawer @reload="tableApi.query()" />
    <VehicleDetailDrawer append-to-main />
  </Page>
</template>
