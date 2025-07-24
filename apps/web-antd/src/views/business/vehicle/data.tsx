import type { FormSchemaGetter } from '#/adapter/form';
import type { VxeGridProps } from '#/adapter/vxe-table';

import { DictEnum } from '@vben/constants';
import { getPopupContainer } from '@vben/utils';
import { getDictOptions } from '#/utils/dict';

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
    component: 'Select',
    componentProps: {
      getPopupContainer,
      mode: 'single',
      optionFilterProp: 'label',
      optionLabelProp: 'label',
      placeholder: '请先选择型号',
    },
    fieldName: 'modelId',
    label: '型号',
  },
  {
    component: 'DatePicker',
    componentProps: {
      showTime: true,
      format: 'YYYY-MM-DD HH:mm:ss',
      valueFormat: 'YYYY-MM-DD HH:mm:ss',
      getPopupContainer,
    },
    label: '生产时间',
    fieldName: 'productionTime',
    rules: 'required',
  },
  {
    component: 'RadioGroup',
    componentProps: {
      buttonStyle: 'solid',
      options: getDictOptions(DictEnum.SYS_NORMAL_DISABLE),
      optionType: 'button',
    },
    defaultValue: '0',
    fieldName: 'status',
    formItemClass: 'col-span-2 lg:col-span-1',
    label: '状态',
  },
  {
    component: 'Textarea',
    dependencies: {
      show: () => true,
      triggerFields: [''],
    },
    fieldName: 'vehicleDesc',
    label: '备注',
  },
];
