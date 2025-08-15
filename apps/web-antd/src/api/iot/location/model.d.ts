export interface LocationSegmentQuery {
  mmsi: number;
  startTime: string;
  endTime: string;
  startIndex?: number;
  endIndex?: number;
}
