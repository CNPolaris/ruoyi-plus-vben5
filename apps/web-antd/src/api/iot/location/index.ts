import type { ID, IDS, PageQuery, PageResult } from '#/api/common';

import { requestClient } from '#/api/request';

import type { LocationSegmentQuery, VehicleLocation } from './model';

enum Api {
  segmentCount = '/iot/vehicleLocation/segment/count',
  locationSegmentList = '/iot/vehicleLocation/segment',
}

export async function locationSegmentCount(params: LocationSegmentQuery) {
  return requestClient.get<number>(Api.segmentCount, { params });
}

export async function locationSegmentList(params: LocationSegmentQuery) {
  return requestClient.get<VehicleLocation[]>(Api.locationSegmentList, {
    params,
  });
}
