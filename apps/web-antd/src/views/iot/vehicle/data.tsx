import type { FormSchemaGetter } from '#/adapter/form';
import type { VxeGridProps } from '#/adapter/vxe-table';

import { DictEnum } from '@vben/constants';
import { getPopupContainer } from '@vben/utils';
import { renderDict } from '#/utils/render';

import { getDictOptions } from '#/utils/dict';

import dayjs from 'dayjs';

import { z } from '#/adapter/form';

export const querySchema: FormSchemaGetter = () => [
  {
    component: 'Input',
    fieldName: 'mmsi',
    label: '识别号',
  },
  {
    component: 'Select',
    componentProps: {
      getPopupContainer,
      options: getDictOptions(DictEnum.SYS_NORMAL_DISABLE),
    },
    fieldName: 'status',
    label: '状态',
  },
];

export const columns: VxeGridProps['columns'] = [
  {
    field: 'mmsi',
    title: '识别码',
    width: 120,
    fixed: 'left',
  },
  {
    field: 'apiKey',
    title: '客户端Key',
    width: 150,
  },
  {
    field: 'secretKey',
    title: '客户端密钥',
    width: 150,
  },
  {
    field: 'latestLng',
    title: '最新经度',
    width: 150,
  },

  {
    field: 'latestLat',
    title: '最新纬度',
    width: 150,
  },
  {
    field: 'latestUpdate',
    title: '最后定位时间',
    width: 150,
    formatter: ({ cellValue }) => {
      return dayjs(cellValue).format('YYYY-MM-DD HH:mm:ss:SSS');
    },
  },
  {
    field: 'productionTime',
    title: '生产时间',
    width: 150,
  },
  {
    field: 'validTimeStart',
    title: '有效期开始时间',
    width: 150,
  },
  {
    field: 'validTimeEnd',
    title: '有效期结束时间',
    width: 150,
  },
  {
    field: 'status',
    title: '状态',
    slots: { default: 'status' },
    width: 80,
  },
  {
    title: '在线状态',
    field: 'onLine',
    width: 80,
    slots: {
      default: ({ row }) => {
        return renderDict(row.onLine, DictEnum.SYS_NORMAL_DISABLE);
      },
    },
  },
  {
    field: 'action',
    fixed: 'right',
    slots: { default: 'action' },
    title: '操作',
    width: 200,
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
    defaultValue: dayjs().startOf('day'),
  },
  {
    component: 'DatePicker',
    componentProps: {
      showTime: true,
      format: 'YYYY-MM-DD HH:mm:ss',
      valueFormat: 'YYYY-MM-DD HH:mm:ss',
      getPopupContainer,
    },
    label: '有效期开始时间',
    fieldName: 'validTimeStart',
    rules: 'required',
    defaultValue: dayjs().startOf('day'),
  },
  {
    component: 'DatePicker',
    componentProps: {
      showTime: true,
      format: 'YYYY-MM-DD HH:mm:ss',
      valueFormat: 'YYYY-MM-DD HH:mm:ss',
      getPopupContainer,
    },
    label: '有效期结束时间',
    fieldName: 'validTimeEnd',
    rules: 'required',
    defaultValue: dayjs().add(365, 'day').endOf('day'),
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
