<script lang="ts" setup>
import { useVbenForm, useVbenModal, VbenButton } from '@vben/common-ui';
import { ElAmap } from '@vuemap/vue-amap';
import { useRouter } from 'vue-router';
import { querySchema } from './data';
import { message } from 'ant-design-vue';
import { onMounted, ref, computed, onUnmounted, reactive } from 'vue';
import dayjs from 'dayjs';
import { gps84_To_gcj02 } from '@vuemap/vue-amap'
import { locationSegmentCount, locationSegmentList } from '#/api/iot/location';
import type { LocationSegmentQuery, VehicleLocation } from '#/api/iot/location/model';

// 地图初始化
const zoom = ref(12);
const center = ref([121.599_96, 31.197_646]);
const map = ref(null);
const animationInterval = ref<null>(null);
const vehiclePolyline = reactive({
  path: [] as [number, number][],
  strokeColor: '#FF0000',
  strokeWeight: 5,
});
const animationLine = reactive({
  path: [] as [number, number][],
  strokeColor: '#FF6600',
  strokeWeight: 5,
  visible: false,
});
const animationMarker = reactive({
  visible: false,
  position: [121.599_96, 31.197_646],
  icon: 'https://a.amap.com/jsapi_demos/static/demo-center/icons/poi-marker-default.png',
});
const init = (o: any) => {
  map.value = o;
};

// 轨迹数据相关
const totalCount = ref(0); // 总点数
const segmentSize = ref(1000); // 每段轨迹点数
const totalPages = computed<number>(() => {
  return totalCount.value > 0
    ? Math.ceil(totalCount.value / segmentSize.value)
    : 0;
});
const rawPoints = ref<VehicleLocation[]>([]); // 原始点数据
const simplePoints = ref<VehicleLocation[]>([]); // 处理后的点数据
const currentLoadedSegments = ref<number[]>([]); // 已加载的段
const loadingSegments = ref<number[]>([]); // 正在加载的段
const isLoadingSegments = computed<boolean>(() => {
  return loadSequence.value.length > 0;
});
// 分时加载相关
const isLoadingAll = ref<boolean>(false); // 是否正在执行全量分时加载
const loadInterval = ref<number>(500); // 分段加载间隔(ms)
const loadSequence = ref<number[]>([]); // 加载序列
const currentLoadIndex = ref<number>(0); // 当前加载索引
const loadTimer = ref<NodeJS.Timeout | null>(null); // 加载定时器

// 状态控制
const startTimeRecord = ref<string>('');
const endTimeRecord = ref<string>('');
const isLoading = ref<boolean>(false);
const isAnimating = ref<boolean>(false);
const simplifyThreshold = ref<number>(50); // 轨迹简化阈值(米)
const currentAnimationIndex = ref<number>(0);
// 路由
const router = useRouter();

onMounted(async () => {
  console.log(router.currentRoute.value.query.mmsi);
  isLoading.value = false;
});
onUnmounted(() => {
  cancelLoadAll();
});
// 弹窗
const [Modal, modalApi] = useVbenModal({
  onConfirm: async () => {
    console.log('开始加载所有轨迹数据');
    loadAllSegments();
    modalApi.close();
  },
  onCancel: () => {
    console.log('取消加载轨迹数据');
    cancelLoadAll();
    modalApi.close();
  },
});
// 查询表单
const [QueryForm] = useVbenForm({
  collapsed: true,
  schema: querySchema(),
  layout: 'horizontal',
  handleSubmit: onSearch,
  commonConfig: {
    labelWidth: 80,
    componentProps: {
      allowClear: true,
    },
  },
  submitButtonOptions: {
    content: '查询',
  },
  wrapperClass: 'grid-cols-1 md:grid-cols-2',
});

// 查询时间段内轨迹数量和分片数量
async function onSearch(values: Record<string, any>) {
  isLoading.value = true;

  if (dayjs(values.startTime).diff(dayjs(values.endTime), 'day', true) > 0) {
    message.error('开始时间不能晚于结束时间');
    return;
  }
  try {
    // 1.验证时间片内轨迹总数
    await handleTrackCount(
      dayjs(values.startTime).format('YYYY-MM-DD HH:mm:ss'),
      dayjs(values.endTime).format('YYYY-MM-DD HH:mm:ss'),
    );
    console.log('查询到的轨迹总数:', totalCount.value);
    if (totalCount.value === 0) {
      message.warn('该时间段内没有轨迹数据');
      return;
    }
    // 2.调整每段轨迹点数
    adjustSegmentSize();
    console.log('每段轨迹点数:', segmentSize.value);
    // 3.开启弹窗显示数据信息并询问是否开始加载、渲染
    modalApi.open();
  } catch (error) {
    console.error('查询轨迹数量失败:', error);
    message.error('查询轨迹数量失败，请稍后重试');
  } finally {
    isLoading.value = false;
  }
}
/**
 * 调整分段轨迹数据
 */
function adjustSegmentSize() {
  if (totalCount.value <= 5000) {
    segmentSize.value = 1000; // 数据量小时，每段加载1000点
  } else if (totalCount.value <= 20000) {
    segmentSize.value = 2000; // 中等数据量，每段加载2000点
  } else {
    segmentSize.value = 5000; // 大数据量，每段加载5000点
  }
}

/**
 * 加载所有轨迹数据
 */
async function loadAllSegments() {
  if (isLoadingSegments.value || totalCount.value === 0 || isLoadingAll.value) {
    console.warn('当前正在加载或没有数据可加载');
    return;
  }
  // 计算尚未加载的数据
  const unloadedPages: number[] = [];
  for (let i = 0; i <= totalPages.value; i++) {
    if (!currentLoadedSegments.value.includes(i)) {
      unloadedPages.push(i);
    }
  }
  console.log('未加载的轨迹段:', unloadedPages);
  if (unloadedPages.length === 0) {
    message.info('所有轨迹数据已加载');
    return;
  }
  // 初始化加载序列
  isLoadingAll.value = true;
  loadSequence.value = [...unloadedPages];
  currentLoadIndex.value = 0;
  // 开始分时加载
  await loadNextInSequence();
}
/**
 * 分时加载轨迹数据
 * 通过定时器控制每段加载间隔
 */
async function loadNextInSequence() {
  // 如果加载已取消或完成，退出
  if (
    !isLoadingAll.value ||
    currentLoadIndex.value >= loadSequence.value.length
  ) {
    completeLoadAll();
    console.log('所有轨迹数据加载完成');
    return;
  }
  // 加载当前段
  const currentPage = loadSequence.value[currentLoadIndex.value];
  const success = await loadSegment(currentPage);
  // 如果加载成功，继续下一段
  if (success) {
    currentLoadIndex.value++;
    // 设置下一段的加载定时器
    loadTimer.value = setTimeout(() => {
      loadNextInSequence();
    }, loadInterval.value);
    console.log(
      `加载第 ${currentPage} 段轨迹数据成功，当前加载索引: ${currentLoadIndex.value}`,
    );
  } else {
    // 加载失败，停止整个序列
    completeLoadAll();
    console.error(`加载第 ${currentPage} 段轨迹数据失败，停止加载`);
  }
}

// 完成全量加载
function completeLoadAll() {
  if (loadTimer.value) {
    clearTimeout(loadTimer.value);
    loadTimer.value = null;
  }

  isLoadingAll.value = false;
  loadSequence.value = [];
  currentLoadIndex.value = 0;
}
// 取消全量加载
const cancelLoadAll = (): void => {
  if (loadTimer.value) {
    clearTimeout(loadTimer.value);
    loadTimer.value = null;
  }

  isLoadingAll.value = false;
  loadSequence.value = [];
  currentLoadIndex.value = 0;
};

/**
 * 分段加载制定段轨迹数据
 * @param page 页码
 */
async function loadSegment(page: number): Promise<boolean> {
  if (
    startTimeRecord.value === null ||
    endTimeRecord.value === null ||
    !isLoadingSegments.value
  ) {
    console.warn(
      '请先设置时间段或当前正在加载其他段',
      startTimeRecord.value,
      endTimeRecord.value,
      isLoadingSegments.value,
    );
    return false;
  }
  // 标记为正在加载
  loadingSegments.value = [...loadingSegments.value, page];
  isLoading.value = true;
  try {
    // 计算当前段的起始和结束索引
    const startIndex = (page - 1) * segmentSize.value;
    const endIndex = Math.min(
      startIndex + segmentSize.value - 1,
      totalCount.value - 1,
    );
    // 分段加载
    await handleGetTrackData(
      startTimeRecord.value,
      endTimeRecord.value,
      page,
      segmentSize.value,
    );
    // 将新数据添加到原始点数据中
    // rawPoints.value = [...rawPoints.value, ...segmentData];
    // 记录已经加载的段
    currentLoadedSegments.value = [...currentLoadedSegments.value, page].sort(
      (a, b) => a - b,
    );
    // 更新轨迹显示渲染
    updateTrackDisplay();
    return true;
  } catch (error) {
    console.error('加载轨迹数据失败:', error);
    message.error('加载轨迹数据失败，请稍后重试');
    return false;
  } finally {
    // 移除正在加载的段
    loadingSegments.value = loadingSegments.value.filter((p) => p !== page);
    isLoading.value = false;
  }
}
/**
 * 重新在地图上进行渲染
 */
function updateTrackDisplay() {
  console.log('更新轨迹显示渲染');
  console.log('当前原始轨迹点数:', rawPoints.value.length);
  if (rawPoints.value.length === 0) {
    simplePoints.value = [];
    return;
  }
  // todo: 轨迹简化效果差
  // 简化轨迹数据
  // simplifyTrackData(rawPoints.value, simplifyThreshold.value); // 假设阈值为10米
  // console.log('当前简化后轨迹点数:', simplePoints.value.length);
  // 重新进行动画渲染
  renderTranckAnimationOnMap();
}
/**
 * 在地图上渲染轨迹动画
 */
function renderTranckAnimationOnMap() {
  // 创建轨迹线
  createTrackLine();
  // 适配地图视野
  fitTrackBounds();
}
/**
 * 坐标转换 强制进行浮点数处理
 * @param lng 
 * @param lat 
 */
function convertCoordinate(lng: number, lat: number): [number, number] {
  const gcj02 = gps84_To_gcj02(Number.parseFloat(lng), Number.parseFloat(lat));
  return [gcj02.lng, gcj02.lat];
}
/**
 * 创建轨迹线
 */
function createTrackLine() {
  vehiclePolyline.path = rawPoints.value.map((p) => {
    return convertCoordinate(p.lng, p.lat);
  });
  rawPoints.value = []; // 清空原始点数据以节省内存
}
/**
 * 适配地图视野
 */
function fitTrackBounds() {

}
/**
 * 开始轨迹动画
 */
function startAnimation() {
  // 清除上一个动画
  stopAnimation();

  isAnimating.value = true;
  currentAnimationIndex.value = 0;
  // 启动动画
  const animationSpeed = Math.max(50, 500 - rawPoints.value.length / 10); // 根据点数调整速度
  animationMarker.visible = true;
  animationLine.visible = true;

  animationInterval.value = setInterval(() => {
    if (currentAnimationIndex.value >= rawPoints.value.length - 1) {
      // 动画结束，重置
      currentAnimationIndex.value = 0;
      animationLine.path = [];
    } else {
      currentAnimationIndex.value++;
      const currentPoint = rawPoints.value[currentAnimationIndex.value];
      const convertResult = convertCoordinate(
        currentPoint?.lng,
        currentPoint?.lat,
      );
      // 更新标记
      animationMarker.position = [convertResult[0], convertResult[1]];
      // 更新动画轨迹
      animationLine.path.push([convertResult[0], convertResult[1]]);
      // 移动地图中心
      if (currentAnimationIndex.value % 50 === 0) {
        center.value = [convertResult[0], convertResult[1]];
      }
    }
  }, animationSpeed);
}

/**
 * 结束轨迹动画
 */
function stopAnimation() {
  if (animationInterval.value) {
    clearInterval(animationInterval.value);
    animationInterval.value = null;
  }
  isAnimating.value = false;

  animationMarker.visible = false;
  animationLine.visible = false;

  animationLine.path = [];
  animationMarker.position = [];
}
/**
 * 查询时间段内的轨迹总数
 * @param startTime 开始时间
 * @param endTime 结束时间
 */
async function handleTrackCount(startTime: string, endTime: string) {
  // 获取数据点数量
  const queryParams: LocationSegmentQuery = {
    mmsi: Number(router.currentRoute.value.query.mmsi),
    startTime,
    endTime,
  };
  await locationSegmentCount(queryParams).then((res) => {
    totalCount.value = res;
  });
  startTimeRecord.value = startTime;
  endTimeRecord.value = endTime;
  return totalCount.value; // 返回总点数
}
/**
 * 查询时间段内的轨迹数据
 * @param startTime 开始时间
 * @param endTime 结束时间
 * @param startIndex 起始索引
 * @param endIndex 结束索引
 */
async function handleGetTrackData(
  startTime: string,
  endTime: string,
  segmentPage: number,
  segmentSize: number,
) {
  // 模拟获取轨迹数据
  console.log(
    `获取轨迹数据: ${startTime} - ${endTime}, 页码: ${segmentPage}, 每页大小: ${segmentSize}`,
  );
  const params: LocationSegmentQuery = {
    mmsi: Number(router.currentRoute.value.query.mmsi),
    startTime,
    endTime,
    segmentPage,
    segmentSize,
  };

  await locationSegmentList(params).then((res) => {
    rawPoints.value = [...rawPoints.value, ...res];
  });
}
/**
 * 简化轨迹数据（道格拉斯-普克算法）
 * @param points 轨迹点数组
 * @param threshold 轨迹控制精度
 * @todo 轨迹简化效果太差 暂时使用原数据
 */
const simplifyTrackData = (points: VehicleLocation[], threshold: number): void => {
  if (threshold <= 0 || points.length <= 2) {
    simplePoints.value = [...points];
    return;
  }

  // 将阈值从米转换为经纬度差异（基于WGS84椭球）
  const metersToDegrees = 1 / 111319.444; // 1米约等于多少度
  const epsilon = threshold * metersToDegrees;

  // 道格拉斯-普克算法实现
  const simplify = (
    points: VehicleLocation[],
    start: number,
    end: number,
    epsilon: number,
    result: number[],
  ): void => {
    // 找到离线段最远的点
    let maxDist = 0;
    let index = 0;
    const startPoint = points[start];
    const endPoint = points[end];

    for (let i = start + 1; i < end; i++) {
      const dist = perpendicularDistance(points[i], startPoint, endPoint);
      if (dist > maxDist) {
        maxDist = dist;
        index = i;
      }
    }

    // 如果最远点距离大于阈值，则递归处理
    if (maxDist > epsilon) {
      simplify(points, start, index, epsilon, result);
      simplify(points, index, end, epsilon, result);
    } else {
      // 否则只保留端点
      if (end !== result[result.length - 1]) {
        result.push(end);
      }
    }
  };

  // 计算点到线段的垂直距离
  const perpendicularDistance = (
    point: VehicleLocation,
    start: VehicleLocation,
    end: VehicleLocation,
  ): number => {
    const A = point.lng - start.lng;
    const B = point.lat - start.lat;
    const C = end.lng - start.lng;
    const D = end.lat - start.lat;

    const dot = A * C + B * D;
    const lenSq = C * C + D * D;
    let param = -1;

    if (lenSq !== 0) param = dot / lenSq;

    let xx: number, yy: number;

    if (param < 0) {
      xx = start.lng;
      yy = start.lat;
    } else if (param > 1) {
      xx = end.lng;
      yy = end.lat;
    } else {
      xx = start.lng + param * C;
      yy = start.lat + param * D;
    }

    const dx = point.lng - xx;
    const dy = point.lat - yy;

    return Math.hypot(dx, dy);
  };

  // 执行简化算法
  const result: number[] = [0]; // 始终保留第一个点
  simplify(points, 0, points.length - 1, epsilon, result);

  // 将索引转换为实际点，并保持顺序
  simplePoints.value = result
    .sort((a, b) => a - b)
    .map((index) => points[index]);
};
</script>

<template>
  <div class="p-1">
    <QueryForm />
  </div>
  <div class="p-1" style="height: 100%; width: 100%">
    <ElAmap :center="center" :zoom="zoom" @init="init">
      <el-amap-layer-satellite />
      <el-amap-polyline
        :editable="false"
        :visible="true"
        :draggable="false"
        :strokeColor="vehiclePolyline.strokeColor"
        :strokeWeight="vehiclePolyline.strokeWeight"
        :path="vehiclePolyline.path"
      />
      <el-amap-polyline
        :editable="false"
        :visible="animationLine.visible"
        :draggable="false"
        :strokeColor="animationLine.strokeColor"
        :strokeWeight="animationLine.strokeWeight"
        :path="animationLine.path"
      />
      <el-amap-marker
        :icon="animationMarker.icon"
        :position="animationMarker.position"
        :visible="animationMarker.visible"
      />
    </ElAmap>
    <Modal>
      <template #title>轨迹数据加载</template>
      <div class="pagination-control">
        <p>
          共 {{ totalCount }} 个坐标点, 分为 {{ totalPages }} 段加载,
          每段加载点数: {{ segmentSize }}
        </p>
        <p>是否立即开始加载？</p>
      </div>
    </Modal>
  </div>
</template>

<style scoped>
.pagination-control {
  margin-bottom: 18px;
  padding: 12px;
  border-radius: 4px;
}

.pagination-control p {
  margin: 0 0 10px 0;
  font-size: 16px;
}
</style>
