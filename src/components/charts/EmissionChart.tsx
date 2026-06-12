import React, { useEffect, useRef } from 'react';
import * as echarts from 'echarts';
import type { EmissionDataPoint } from '@/types';
import { EMISSION_THRESHOLDS } from '@/types';

interface EmissionChartProps {
  data: EmissionDataPoint[];
}

const EmissionChart: React.FC<EmissionChartProps> = ({ data }) => {
  const chartRef = useRef<HTMLDivElement>(null);
  const chartInstance = useRef<echarts.ECharts | null>(null);

  useEffect(() => {
    if (!chartRef.current) return;

    if (!chartInstance.current) {
      chartInstance.current = echarts.init(chartRef.current, 'dark');
    }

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
        data: ['二氧化硫', '氮氧化物', '颗粒物'],
        textStyle: {
          color: '#94A3B8',
        },
      },
      grid: {
        left: '3%',
        right: '3%',
        bottom: '3%',
        top: '12%',
        containLabel: true,
      },
      xAxis: {
        type: 'category',
        data: data.map(d => d.time),
        axisLine: {
          lineStyle: {
            color: 'rgba(255,255,255,0.1)',
          },
        },
        axisLabel: {
          color: '#64748B',
          fontSize: 11,
        },
      },
      yAxis: {
        type: 'value',
        name: '浓度(mg/m³)',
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
      series: [
        {
          name: '二氧化硫',
          type: 'bar',
          stack: 'total',
          data: data.map(d => d.so2),
          itemStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: '#F97316' },
              { offset: 1, color: '#F9731640' },
            ]),
            borderRadius: [2, 2, 0, 0],
          },
          markLine: {
            silent: true,
            symbol: 'none',
            lineStyle: {
              color: '#EF4444',
              type: 'dashed',
              width: 1,
            },
            data: [
              {
                yAxis: EMISSION_THRESHOLDS.so2,
                label: {
                  formatter: `SO₂阈值: ${EMISSION_THRESHOLDS.so2}`,
                  color: '#EF4444',
                  fontSize: 10,
                },
              },
            ],
          },
        },
        {
          name: '氮氧化物',
          type: 'bar',
          stack: 'total',
          data: data.map(d => d.nox),
          itemStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: '#3B82F6' },
              { offset: 1, color: '#3B82F640' },
            ]),
            borderRadius: [2, 2, 0, 0],
          },
          markLine: {
            silent: true,
            symbol: 'none',
            lineStyle: {
              color: '#EF4444',
              type: 'dashed',
              width: 1,
            },
            data: [
              {
                yAxis: EMISSION_THRESHOLDS.nox,
                label: {
                  formatter: `NOx阈值: ${EMISSION_THRESHOLDS.nox}`,
                  color: '#EF4444',
                  fontSize: 10,
                },
              },
            ],
          },
        },
        {
          name: '颗粒物',
          type: 'bar',
          stack: 'total',
          data: data.map(d => d.particulate),
          itemStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: '#10B981' },
              { offset: 1, color: '#10B98140' },
            ]),
            borderRadius: [2, 2, 0, 0],
          },
          markLine: {
            silent: true,
            symbol: 'none',
            lineStyle: {
              color: '#EF4444',
              type: 'dashed',
              width: 1,
            },
            data: [
              {
                yAxis: EMISSION_THRESHOLDS.particulate,
                label: {
                  formatter: `颗粒物阈值: ${EMISSION_THRESHOLDS.particulate}`,
                  color: '#EF4444',
                  fontSize: 10,
                },
              },
            ],
          },
        },
      ],
    };

    chartInstance.current.setOption(option);

    const handleResize = () => chartInstance.current?.resize();
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, [data]);

  return <div ref={chartRef} className="w-full h-[350px]" />;
};

export default EmissionChart;
