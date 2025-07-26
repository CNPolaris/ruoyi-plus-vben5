export interface Vehicle {
  id: number;
  mmsi: string;
  modelId: number;
  modelName: string;
  productionTime: string;
  status: string;
  clientSecret: string;
  validTimeStart: string;
  validTimeEnd: string;
  brokerStatus: string;
}
