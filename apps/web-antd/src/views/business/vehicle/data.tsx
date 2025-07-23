import type { FormSchemaGetter } from '#/adapter/form';
import type { VxeGridProps } from '#/adapter/vxe-table';

import { getPopupContainer } from '@vben/utils';

import dayjs from 'dayjs';

import { z } from '#/adapter/form';


export const querySchema: FormSchemaGetter = () => [
  {
    component: 'Input',
    fieldName: 'vin',
    label: '识别号',
  },
  {
    component: 'Select',
    fieldName: 'modelId',
    label: '型号',
    defaultValue: '',
    componentProps: {
      allowClear: false,
    },
  },
];


export const columns: VxeGridProps['columns'] = [
  { type: 'checkbox', width: 60 },
  {
    field: 'id',
    title: '编号',
  },
  {
    field: 'vin',
    title: '识别码',
  },
  {
    field: 'productionTime',
    title: '生产时间',
  },
  {
    field: 'createTime',
    title: '创建时间',
  },
  {
    field: 'updateTime',
    title: '更新时间',
  },
  {
    field: 'action',
    fixed: 'right',
    slots: { default: 'action' },
    title: '操作',
    width: 300,
  },
];



export const drawerSchema: FormSchemaGetter = () => [
  {
    component: 'Input',
    dependencies: {
      show: () => false,
      triggerFields: [''],
    },
    fieldName: 'id',
    label: 'id',
  },
    {
    component: 'Input',
    dependencies: {
      show: () => true,
      triggerFields: [''],
    },
    fieldName: 'vehicleDesc',
    label: 'vehicleDesc',
  },
];
