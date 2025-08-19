import type { ID, IDS, PageQuery, PageResult } from '#/api/common';

import { requestClient } from '#/api/request';
import { ApiTwoTone } from '@ant-design/icons-vue';

import type { ProductsVO, RecordsVO, VersionsVO } from './model';

enum Api {
  productsRoot = '/iot/artifacts/products',
  productsList = '/iot/artifacts/products/list',
  productsExport = '/iot/artifacts/products/export',
  recordRoot = '/iot/artifacts/records',
  recordList = '/iot/artifacts/records/list',
  recordExport = '/iot/artifacts/records/export',
  versionsRoot = '/iot/artifacts/versions',
  versionsList = '/iot/artifacts/versions/list',
  versionsExport = '/iot/artifacts/export',
}

export function productsListApi(params?: PageQuery) {
  return requestClient.get<PageResult<ProductsVO>>(Api.productsList, {
    params,
  });
}

export function productsAddApi(data: Partial<ProductsVO>) {
  return requestClient.postWithMsg<void>(Api.productsRoot, data);
}

export function productsUpdateApi(data: Partial<ProductsVO>) {
  return requestClient.putWithMsg<void>(Api.productsRoot, data);
}

export function productsRemoveApi(ids: IDS) {
  return requestClient.deleteWithMsg<void>(`${Api.productsRoot}/${ids}`);
}

export function recordsListApi(params?: PageQuery) {
  return requestClient.get<PageResult<RecordsVO>>(Api.recordList, { params });
}

export function recordAddApi(data: Partial<RecordsVO>) {
  return requestClient.postWithMsg<void>(Api.recordRoot, data);
}

export function recordRemoveApi(ids: IDS) {
  return requestClient.deleteWithMsg<void>(`${Api.recordRoot}t/${ids}}`);
}

export function versionsListApi(params?: PageQuery) {
  return requestClient.get<PageResult<VersionsVO>>(Api.versionsList, {
    params,
  });
}

export function versionsAddApi(data: Partial<VersionsVO>) {
  return requestClient.postWithMsg<void>(Api.versionsRoot, data);
}

export function versionsRemoveApi(ids: IDS) {
  return requestClient.deleteWithMsg<void>(`${Api.versionsRoot}/${ids}}`);
}

export function versionsUpdateApi(data: Partial<VersionsVO>) {
  return requestClient.putWithMsg<void>(Api.versionsRoot, data);
}
