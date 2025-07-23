
import type { ID, IDS, PageQuery, PageResult } from '#/api/common';

import { commonExport, ContentTypeEnum } from '#/api/helper';
import { requestClient } from '#/api/request';
import { functionsIn } from 'lodash-es';

enum Api {
  root = '/business',
}
