import type { Vehicle } from './model';

import type { ID, IDS, PageQuery, PageResult } from '#/api/common';

import { requestClient } from '#/api/request';

enum Api {
  root = '/iot/vehicle',
  vehicleExport = '/iot/vehicle/export',
  vehicleList = '/iot/vehicle/list',
  denyVehicle = '/iot/vehicle/deny',
  vehicleStatusChange = '/iot/vehicle/changeStatus',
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

export function vehicleStatusChange(data: Partial<Vehicle>) {
  const requestData = {
    id: data.id,
    mmsi: data.mmsi,
    status: data.status,
  };
  return requestClient.putWithMsg<void>(Api.vehicleStatusChange, requestData);
}

export function vehicleDeny(id: ID) {
  return requestClient.deleteWithMsg<void>(`${Api.denyVehicle}/${id}`);
}
