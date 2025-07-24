import type { Model } from './model';

import type { ID, IDS, PageQuery, PageResult } from '#/api/common';

import { functionsIn } from 'lodash-es';

import { commonExport, ContentTypeEnum } from '#/api/helper';
import { requestClient } from '#/api/request';

enum Api {
  modelExport = '/iot/model/export',
  modelList = '/iot/model/list',
  modelSelectList = '/iot/model/selectList',
  modelStatusChange = '/iot/model/changeStatus',
  root = '/iot/model',
}

export function modelList(params?: PageQuery) {
  return requestClient.get<PageResult<Model>>(Api.modelList, { params });
}

export function modelExport(data: Partial<Model>) {
  return commonExport(Api.modelExport, data);
}

export function modelAdd(data: Partial<Model>) {
  return requestClient.postWithMsg<void>(Api.root, data);
}

export function modelUpdate(data: Partial<Model>) {
  return requestClient.putWithMsg<void>(Api.root, data);
}

export function modelRemove(ids: IDS) {
  return requestClient.deleteWithMsg<void>(`${Api.root}/${ids}`);
}

export function modelStatusCHange(data: Partial<Model>) {
  const requestData = {
    id: data.id,
    status: data.status,
  };
  return requestClient.putWithMsg<void>(Api.modelStatusChange, requestData);
}

export function modelSelectList() {
  return requestClient.get<Model[]>(Api.modelSelectList);
}
