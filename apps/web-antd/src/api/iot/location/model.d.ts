export interface LocationSegmentQuery {
  mmsi: number;
  startTime: string;
  endTime: string;
  segmentPage?: number;
  segmentSize?: number;
}

export interface VehicleLocation {
  vehicleId: number;
  lng: number;
  lat: number;
  speed: number;
  direction: number;
  recordTime: string;
}
