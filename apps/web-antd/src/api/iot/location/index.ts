import type { ID, IDS, PageQuery, PageResult } from '#/api/common';

import { requestClient } from '#/api/request';

import type { LocationSegmentQuery } from './model';

enum Api {
  segmentCount = '/iot/vehicleLocation/segment/count',
}

export async function locationSegmentCount(params: LocationSegmentQuery) {
  return requestClient.get<number>(Api.segmentCount, { params });
}
