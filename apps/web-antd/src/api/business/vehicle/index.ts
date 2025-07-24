import type {
  Vehicle,
} from './model';

import type { ID, IDS, PageQuery, PageResult } from '#/api/common';

import { commonExport, ContentTypeEnum } from '#/api/helper';
import { requestClient } from '#/api/request';
import { functionsIn } from 'lodash-es';

enum Api {
  root = '/iot/vehicle',
  vehicleExport = '/iot/vehicle/export',
  vehicleList = '/iot/vehicle/list',
}

export function vehicleList(params?: PageQuery) {
  return requestClient.get<PageResult<Vehicle>>(Api.vehicleList, { params });
}

export function vehicleAdd(data: Partial<Vehicle>) {
  return requestClient.postWithMsg<void>(Api.root, data);
}

export function vehicleRemove(vehicleIds: IDS) {
  return requestClient.deleteWithMsg<void>(`${Api.root}/${vehicleIds}`);
}

export function vehicleUpdate(data: Partial<Vehicle>) {
  return requestClient.putWithMsg<void>(Api.root, data);
}

export function vehicleInfo(id: ID) {
  return requestClient.get<Vehicle>(`${Api.root}/${id}`);
}
