import type { BrokerMsg } from "./model";

import type { ID, IDS, PageQuery, PageResult } from '#/api/common';

import { requestClient } from '#/api/request';

enum Api {
  brokerMsgExport = '/iot/brokerMsg/export',
  brokerMsgList = '/iot/brokerMsg/list',
  root = '/iot/brokerMsg',
}

export function brokerMsgList(params?: PageQuery) {
  return requestClient.get<PageResult<BrokerMsg>>(Api.brokerMsgList, {
    params,
  });
}
