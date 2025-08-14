const EARTH_RADIUS = 6_378_245;
const EE = 0.006_693_421_622_965_943_23;
const PI = Math.PI;
const PI_X2 = PI * 2;
const PI_X6 = PI * 6;

/**
 * 预计算三角函数值（减少重复计算）
 * @param lng 经度
 * @param lat 纬度
 */
function precomputeTrigonometrics(lng: number, lat: number) {
  const sin6Lng = Math.sin(lng * PI_X6);
  const sin2Lng = Math.sin(lng * PI_X2);
  const sinLat = Math.sin(lat * PI);
  const sinLat3 = Math.sin((lat / 3) * PI);
  const sinLat12 = Math.sin((lat / 12) * PI);
  const sinLat30 = Math.sin((lat / 30) * PI);

  return { sin6Lng, sin2Lng, sinLat, sinLat3, sinLat12, sinLat30 };
}

/**
 * 优化后的纬度转换函数
 * @param lng 经度
 * @param lat 纬度
 */
function transformLat(lng: number, lat: number): number {
  const absLng = Math.abs(lng);
  const { sin6Lng, sin2Lng, sinLat, sinLat3, sinLat12, sinLat30 } =
    precomputeTrigonometrics(lng, lat);

  // 合并常数计算
  return (
    -100 +
    2 * lng +
    3 * lat +
    0.2 * lat * lat +
    0.1 * lng * lat +
    0.2 * Math.sqrt(absLng) +
    (40 * sin6Lng + 40 * sin2Lng) / 3 +
    (160 * sinLat + 320 * sinLat3) / 3 +
    (640 * sinLat12 + 1280 * sinLat30) / 3
  );
}

/**
 * 优化后的经度转换函数
 * @param lng 经度
 * @param lat 纬度
 */
function transformLng(lng: number, lat: number): number {
  const absLng = Math.abs(lng);
  const { sin6Lng, sin2Lng } = precomputeTrigonometrics(lng, lat);

  // 预计算其他三角函数
  const sinLng = Math.sin(lng * PI);
  const sinLng3 = Math.sin((lng / 3) * PI);
  const sinLng12 = Math.sin((lng / 12) * PI);
  const sinLng30 = Math.sin((lng / 30) * PI);

  // 合并常数计算
  return (
    300 +
    lng +
    2 * lat +
    0.1 * lng * lng +
    0.1 * lng * lat +
    0.1 * Math.sqrt(absLng) +
    (40 * sin6Lng + 40 * sin2Lng) / 3 +
    (40 * sinLng + 80 * sinLng3) / 3 +
    (300 * sinLng12 + 600 * sinLng30) / 3
  );
}

/**
 * 判断是否在中国境外（使用常量优化）
 */
function outOfChina(lng: number, lat: number): boolean {
  return lng < 72.004 || lng > 137.8347 || lat < 0.8293 || lat > 55.8271;
}

/**
 * 公共转换计算（消除重复代码）
 * @param lng 经度
 * @param lat 纬度
 */
function calculateDelta(lng: number, lat: number): [number, number] {
  const dLat = transformLat(lng - 105, lat - 35);
  const dLng = transformLng(lng - 105, lat - 35);

  const radLat = (lat / 180) * PI;
  const sinLat = Math.sin(radLat);
  const magic = 1 - EE * sinLat * sinLat;
  const sqrtMagic = Math.sqrt(magic);

  // 优化后的坐标偏移计算
  const magicFactor = (EARTH_RADIUS * (1 - EE)) / (magic * sqrtMagic);
  const deltaLat = (dLat * 180) / (magicFactor * PI);
  const deltaLng =
    (dLng * 180) / ((EARTH_RADIUS / sqrtMagic) * Math.cos(radLat) * PI);

  return [deltaLng, deltaLat];
}

/**
 * WGS84转GCJ02（火星坐标系）
 */
export function wgs84toGcj02(lng: number, lat: number): [number, number] {
  lng = Number.parseFloat(lng);
  lat = Number.parseFloat(lat);
  if (outOfChina(lng, lat)) return [lng, lat];

  const [dLng, dLat]: [number, number] = calculateDelta(lng, lat);
  return [lng + dLng, lat + dLat];
}

/**
 * GCJ02转WGS84（GPS坐标系）
 */
export function gcj02toWgs84(lng: number, lat: number): [number, number] {
  if (outOfChina(lng, lat)) return [lng, lat];

  const [dLng, dLat] = calculateDelta(lng, lat);
  return [lng * 2 - (lng + dLng), lat * 2 - (lat + dLat)];
}
