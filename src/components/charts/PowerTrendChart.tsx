import React, { useEffect, useRef } from 'react';
import * as echarts from 'echarts';
import type { HistoryDataPoint } from '@/types';

interface PowerTrendChartProps {
  data: HistoryDataPoint[][];
  unitNames: string[];
}

const PowerTrendChart: React.FC<PowerTrendChartProps> = ({ data, unitNames }) => {
  const chartRef = useRef<HTMLDivElement>(null);
  const chartInstance = useRef<echarts.ECharts | null>(null);

  useEffect(() => {
    if (!chartRef.current) return;

    if (!chartInstance.current) {
      chartInstance.current = echarts.init(chartRef.current, 'dark');
    }

    const colors = ['#F97316', '#3B82F6', '#10B981', '#8B5CF6', '#EF4444'];

    const series: echarts.SeriesOption[] = data.map((unitData, index) => ({
      name: `${unitNames[index]} - 发电量`,
      type: 'line',
      smooth: true,
      yAxisIndex: 0,
      data: unitData.map(d => d.powerGeneration),
      lineStyle: {
        width: 2,
        color: colors[index % colors.length],
      },
      itemStyle: {
        color: colors[index % colors.length],
      },
      areaStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: `${colors[index % colors.length]}30` },
          { offset: 1, color: `${colors[index % colors.length]}05` },
        ]),
      },
    }));

    data.forEach((unitData, index) => {
      series.push({
        name: `${unitNames[index]} - 效率`,
        type: 'line',
        smooth: true,
        yAxisIndex: 1,
        data: unitData.map(d => d.efficiency),
        lineStyle: {
          width: 2,
          type: 'dashed',
          color: colors[index % colors.length],
        },
        itemStyle: {
          color: colors[index % colors.length],
        },
      });
    });

    const option: echarts.EChartsOption = {
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'axis',
        backgroundColor: 'rgba(30, 41, 59, 0.95)',
        borderColor: 'rgba(249, 115, 22, 0.3)',
        borderWidth: 1,
        textStyle: {
          color: '#F1F5F9',
        },
      },
      legend: {
        top: 0,
        data: [
          ...unitNames.map(n => `${n} - 发电量`),
          ...unitNames.map(n => `${n} - 效率`),
        ],
        textStyle: {
          color: '#94A3B8',
        },
        icon: 'circle',
        itemWidth: 8,
        itemHeight: 8,
      },
      grid: {
        left: '3%',
        right: '3%',
        bottom: '3%',
        top: '15%',
        containLabel: true,
      },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: data[0]?.map(d => d.time) || [],
        axisLine: {
          lineStyle: {
            color: 'rgba(255,255,255,0.1)',
          },
        },
        axisLabel: {
          color: '#64748B',
          fontSize: 11,
        },
        splitLine: {
          show: false,
        },
      },
      yAxis: [
        {
          type: 'value',
          name: '发电量(万度)',
          nameTextStyle: {
            color: '#94A3B8',
            fontSize: 12,
          },
          axisLine: {
            show: false,
          },
          axisLabel: {
            color: '#64748B',
            fontSize: 11,
          },
          splitLine: {
            lineStyle: {
              color: 'rgba(255,255,255,0.05)',
            },
          },
        },
        {
          type: 'value',
          name: '效率(kWh/吨)',
          nameTextStyle: {
            color: '#94A3B8',
            fontSize: 12,
          },
          axisLine: {
            show: false,
          },
          axisLabel: {
            color: '#64748B',
            fontSize: 11,
          },
          splitLine: {
            show: false,
          },
        },
      ],
      series,
    };

    chartInstance.current.setOption(option);

    const handleResize = () => chartInstance.current?.resize();
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, [data, unitNames]);

  return <div ref={chartRef} className="w-full h-[400px]" />;
};

export default PowerTrendChart;
