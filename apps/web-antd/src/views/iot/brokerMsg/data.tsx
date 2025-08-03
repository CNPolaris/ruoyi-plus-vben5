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
];

export const columns: VxeGridProps['columns'] = [
  {
    field: 'topic',
    title: '话题',
  },
  {
    field: 'msg',
    title: '消息内容',
  },
  {
    field: 'timestamp',
    title: '时间戳',
    formatter: ({ cellValue }) => {
      return dayjs(cellValue).format('YYYY-MM-DD HH:mm:ss');
    },
  },
];
