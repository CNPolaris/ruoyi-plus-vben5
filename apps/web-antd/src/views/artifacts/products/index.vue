<script setup lang="ts">
import type { VbenFormProps } from '@vben/common-ui';

import type { VxeGridProps } from '#/adapter/vxe-table';
import type { PageQuery } from '#/api/common';
import type { Model } from '#/api/iot/model/model';

import { Page } from '@vben/common-ui';

import { columns, querySchema } from './data';

const formOptions: VbenFormProps = {
  commonConfig: {
    labelWidth: 80,
    componentProps: {
      allowClear: true,
    },
  },
  schema: querySchema(),
  wrapperClass: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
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
        // return await modelList({
        //   pageNum: page.currentPage,
        //   pageSize: page.pageSize,
        //   ...formValues,
        // });
      },
    },
  },
  rowConfig: {
    keyField: 'id',
  },
  id: 'products-model-index',
};

const [BasicTable, tableApi] = useVbenVxeGrid<Model, PageQuery>({
  gridOptions,
  formOptions,
});
</script>

<template>
  <Page v-if="isSuperAdmin" :auto-content-height="true">
    <BasicTable title="软件产品" />
  </Page>
</template>
