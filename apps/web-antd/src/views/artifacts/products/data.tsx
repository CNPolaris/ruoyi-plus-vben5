import type { FormSchemaGetter } from '#/adapter/form';
import type { VxeGridProps } from '#/adapter/vxe-table';

import { DictEnum } from '@vben/constants';
import { getPopupContainer } from '@vben/utils';

import { getDictOptions } from '#/utils/dict';

export const querySchema: FormSchemaGetter = () => [
  {
    component: 'Input',
    fieldName: 'name',
    label: '产品名',
  },
];

export const columns: VxeGridProps['columns'] = [
  {
    field: 'name',
    title: '软件名称',
    minWidth: 120,
  },
  {
    field: 'logoUrl',
    title: '软件图标URL',
    minWidth: 120,
  },
  {
    field: 'homepageUrl',
    title: '软件下载站点URL',
    minWidth: 120,
  },
  {
    field: 'status',
    title: '状态',
    slots: { default: 'status' },
    minWidth: 100,
  },
  {
    field: 'description',
    title: '软件描述',
    minWidth: 120,
  },
];
