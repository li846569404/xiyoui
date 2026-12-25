<template>
  <div ref="canvas" class="sales-trend" role="img" :aria-label="'近' + days.length + '天销售额合计' + money(total)" />
</template>
<script setup lang="ts">
import { LineChart } from 'echarts/charts';
import { GridComponent, TooltipComponent } from 'echarts/components';
import { init, use, graphic, type ECharts } from 'echarts/core';
import { SVGRenderer } from 'echarts/renderers';
import { money } from './insights';
use([LineChart, GridComponent, TooltipComponent, SVGRenderer]);

const props = defineProps<{ days: string[]; values: number[]; previous: number[] }>();
const total = computed(() => props.values.reduce((sum, n) => sum + n, 0));
const canvas = ref<HTMLDivElement>();
let chart: ECharts | undefined;
let observer: ResizeObserver | undefined;
const draw = () => {
  chart?.setOption({
    animation: false,
    grid: { left: 6, top: 18, right: 17, bottom: 8, containLabel: true },
    tooltip: { trigger: 'axis', confine: true, valueFormatter: (n: number) => money(n) },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: props.days.map(d => d.slice(5).replace('-', '/')),
      axisTick: { show: false },
      axisLine: { show: false },
      axisLabel: { color: '#817970', margin: 14, hideOverlap: true }
    },
    yAxis: {
      type: 'value',
      min: 0,
      splitNumber: 4,
      axisLabel: { color: '#817970' },
      splitLine: { lineStyle: { color: '#ede7df', type: 'dashed' } }
    },
    series: [
      {
        name: '每日销售额',
        data: props.values,
        type: 'line',
        smooth: 0.28,
        symbol: 'circle',
        showSymbol: props.days.length <= 7,
        symbolSize: 7,
        itemStyle: { color: '#fff', borderColor: '#e45532', borderWidth: 2 },
        lineStyle: { color: '#e45532', width: 2.5 },
        areaStyle: {
          color: new graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#f8b49d99' },
            { offset: 1, color: '#f8b49d04' }
          ])
        }
      },
      {
        name: '上一周期',
        data: props.previous,
        type: 'line',
        smooth: 0.28,
        symbol: 'none',
        itemStyle: { color: '#a6b7b2' },
        lineStyle: { type: 'dashed', width: 2 }
      }
    ]
  });
};
onMounted(() => {
  if (!canvas.value) return;
  chart = init(canvas.value, undefined, { renderer: 'svg' });
  observer = new ResizeObserver(() => chart?.resize());
  observer.observe(canvas.value);
  draw();
});
watch(() => [props.days, props.values, props.previous], draw);
onBeforeUnmount(() => {
  observer?.disconnect();
  chart?.dispose();
});
</script>
<style scoped>
.sales-trend {
  height: 206px;
  width: 100%;
  min-width: 0;
}
</style>
