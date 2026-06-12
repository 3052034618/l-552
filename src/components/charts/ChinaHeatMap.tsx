import React, { useEffect, useRef } from 'react';
import * as echarts from 'echarts';
import type { Province, Factory } from '@/types';
import { useNavigate } from 'react-router-dom';

interface ChinaHeatMapProps {
  provinces: Province[];
  factories: Factory[];
  selectedProvince: string | null;
  onProvinceClick: (provinceId: string | null) => void;
}

const ChinaHeatMap: React.FC<ChinaHeatMapProps> = ({
  provinces,
  factories,
  selectedProvince,
  onProvinceClick,
}) => {
  const chartRef = useRef<HTMLDivElement>(null);
  const chartInstance = useRef<echarts.ECharts | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!chartRef.current) return;

    const initChart = async () => {
      try {
        const response = await fetch('https://geo.datav.aliyun.com/areas_v3/bound/100000_full.json');
        const chinaGeoJson = await response.json();

        echarts.registerMap('china', chinaGeoJson);

        if (!chartInstance.current && chartRef.current) {
          chartInstance.current = echarts.init(chartRef.current, 'dark');
        }

        const maxWaste = Math.max(...provinces.map(p => p.dailyWaste));
        const minWaste = Math.min(...provinces.map(p => p.dailyWaste));

        const mapData = provinces.map(p => ({
          name: p.name,
          value: p.dailyWaste,
          id: p.id,
          power: p.powerGeneration,
          factoryCount: p.factoryCount,
        }));

        const factoryPoints = factories
          .filter(f => selectedProvince ? f.provinceId === selectedProvince : true)
          .map(f => ({
            name: f.name,
            value: [f.lng, f.lat, f.todayWaste, f.todayPower],
            factoryId: f.id,
            efficiency: f.efficiency,
          }));

        const option: echarts.EChartsOption = {
          backgroundColor: 'transparent',
          tooltip: {
            trigger: 'item',
            backgroundColor: 'rgba(30, 41, 59, 0.95)',
            borderColor: 'rgba(249, 115, 22, 0.3)',
            borderWidth: 1,
            padding: [12, 16],
            textStyle: {
              color: '#F1F5F9',
              fontSize: 13,
            },
            formatter: (params: any) => {
              if (params.seriesType === 'effectScatter') {
                const data = params.data;
                return `
                  <div style="font-weight: 600; margin-bottom: 8px; color: #F97316;">${data.name}</div>
                  <div style="display: flex; justify-content: space-between; gap: 20px; margin-bottom: 4px;">
                    <span style="color: #94A3B8;">今日处理:</span>
                    <span style="font-weight: 500;">${data.value[2].toLocaleString()} 吨</span>
                  </div>
                  <div style="display: flex; justify-content: space-between; gap: 20px; margin-bottom: 4px;">
                    <span style="color: #94A3B8;">今日发电:</span>
                    <span style="font-weight: 500;">${data.value[3].toLocaleString()} 万度</span>
                  </div>
                  <div style="display: flex; justify-content: space-between; gap: 20px;">
                    <span style="color: #94A3B8;">发电效率:</span>
                    <span style="font-weight: 500; color: ${data.efficiency > 550 ? '#10B981' : '#F59E0B'};">${data.efficiency} kWh/吨</span>
                  </div>
                `;
              }
              const data = params.data;
              if (!data) return '';
              return `
                <div style="font-weight: 600; margin-bottom: 8px; color: #F97316;">${data.name}</div>
                <div style="display: flex; justify-content: space-between; gap: 20px; margin-bottom: 4px;">
                  <span style="color: #94A3B8;">日处理量:</span>
                  <span style="font-weight: 500;">${data.value.toLocaleString()} 吨</span>
                </div>
                <div style="display: flex; justify-content: space-between; gap: 20px; margin-bottom: 4px;">
                  <span style="color: #94A3B8;">日发电量:</span>
                  <span style="font-weight: 500;">${data.power.toLocaleString()} 万度</span>
                </div>
                <div style="display: flex; justify-content: space-between; gap: 20px;">
                  <span style="color: #94A3B8;">电厂数量:</span>
                  <span style="font-weight: 500;">${data.factoryCount} 座</span>
                </div>
              `;
            },
          },
          visualMap: {
            min: minWaste,
            max: maxWaste,
            left: 20,
            bottom: 20,
            text: ['高', '低'],
            textStyle: {
              color: '#94A3B8',
            },
            inRange: {
              color: [
                '#1E3A5F',
                '#2563EB',
                '#3B82F6',
                '#60A5FA',
                '#FBBF24',
                '#F97316',
                '#EF4444',
              ],
            },
            calculable: true,
            itemWidth: 12,
            itemHeight: 120,
          },
          geo: {
            map: 'china',
            roam: true,
            zoom: 1.2,
            center: [104, 35],
            scaleLimit: {
              min: 1,
              max: 3,
            },
            label: {
              show: false,
            },
            emphasis: {
              label: {
                show: true,
                color: '#fff',
                fontSize: 12,
              },
              itemStyle: {
                areaColor: '#F97316',
                shadowColor: 'rgba(249, 115, 22, 0.5)',
                shadowBlur: 20,
              },
            },
            itemStyle: {
              areaColor: '#1E293B',
              borderColor: 'rgba(59, 130, 246, 0.3)',
              borderWidth: 1,
            },
            select: {
              itemStyle: {
                areaColor: '#F97316',
              },
              label: {
                color: '#fff',
              },
            },
            selectedMode: 'single',
          },
          series: [
            {
              name: '垃圾处理量',
              type: 'map',
              map: 'china',
              geoIndex: 0,
              data: mapData,
              selectedMap: selectedProvince
                ? { [provinces.find(p => p.id === selectedProvince)?.name || '']: true }
                : {},
            },
            {
              name: '电厂分布',
              type: 'effectScatter',
              coordinateSystem: 'geo',
              data: factoryPoints,
              symbolSize: (val: number[]) => Math.max(6, Math.min(14, val[2] / 200)),
              rippleEffect: {
                brushType: 'stroke',
                scale: 3,
              },
              itemStyle: {
                color: (params: any) => {
                  const eff = params.data.efficiency;
                  if (eff > 580) return '#10B981';
                  if (eff > 520) return '#F59E0B';
                  return '#EF4444';
                },
                shadowBlur: 10,
                shadowColor: 'rgba(249, 115, 22, 0.5)',
              },
              emphasis: {
                scale: 1.5,
                itemStyle: {
                  shadowBlur: 20,
                },
              },
            },
          ],
        };

        chartInstance.current?.setOption(option);

        chartInstance.current?.on('click', (params: any) => {
          if (params.seriesType === 'effectScatter') {
            navigate(`/factory/${params.data.factoryId}`);
          } else if (params.componentType === 'geo' || params.seriesType === 'map') {
            const province = provinces.find(p => p.name === params.name);
            if (province) {
              if (selectedProvince === province.id) {
                onProvinceClick(null);
              } else {
                onProvinceClick(province.id);
              }
            }
          }
        });
      } catch (error) {
        console.error('Failed to load map:', error);
      }
    };

    initChart();

    const handleResize = () => {
      chartInstance.current?.resize();
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      chartInstance.current?.dispose();
      chartInstance.current = null;
    };
  }, [provinces, factories, selectedProvince, onProvinceClick, navigate]);

  return (
    <div className="glass-card p-4 h-[600px] relative overflow-hidden">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-display font-semibold">全国垃圾处理量热力图</h3>
        <div className="flex items-center gap-4 text-sm">
          <span className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-success-500"></span>
            <span className="text-dark-400">效率高</span>
          </span>
          <span className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-warning-500"></span>
            <span className="text-dark-400">效率中</span>
          </span>
          <span className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-danger-500"></span>
            <span className="text-dark-400">效率低</span>
          </span>
        </div>
      </div>
      <div ref={chartRef} className="w-full h-[calc(100%-60px)]" />
      {selectedProvince && (
        <button
          onClick={() => onProvinceClick(null)}
          className="absolute top-4 right-4 px-4 py-2 bg-dark-700/80 backdrop-blur-sm rounded-lg text-sm hover:bg-dark-600/80 transition-colors border border-white/10"
        >
          查看全国
        </button>
      )}
    </div>
  );
};

export default ChinaHeatMap;
