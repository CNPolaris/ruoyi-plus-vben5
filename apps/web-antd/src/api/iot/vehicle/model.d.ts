export interface Vehicle {
  id: number;
  mmsi: string;
  modelId: number;
  modelName: string;
  productionTime: string;
  status: string;
  apiKey: string;
  secretKey: string;
  validTimeStart: string;
  validTimeEnd: string;
  remark: string;
  brokerStatus: string;
  onLine: string;
  latestLat: number;
  latestLng: number;
  latestUpdate: number;
}
