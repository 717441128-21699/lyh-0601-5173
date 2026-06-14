import { useEffect, useRef } from 'react';
import ReactECharts from 'echarts-for-react';
import type { RoomTypeOccupancy } from '@/types';

interface OccupancyBarChartProps {
  data: RoomTypeOccupancy[];
  loading?: boolean;
  onRoomTypeClick?: (roomTypeId: string) => void;
}

export default function OccupancyBarChart({ data, loading, onRoomTypeClick }: OccupancyBarChartProps) {
  const chartRef = useRef<ReactECharts>(null);

  useEffect(() => {
    const chart = chartRef.current?.getEchartsInstance();
    if (chart) {
      chart.resize();
    }
  }, []);

  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      },
      backgroundColor: 'rgba(15, 23, 42, 0.95)',
      borderColor: '#3b6498',
      textStyle: {
        color: '#e2e8f0'
      },
      formatter: (params: any) => {
        const item = params[0];
        const dataItem = data[item.dataIndex];
        return `
          <div style="font-weight: 600; margin-bottom: 8px;">${item.name}</div>
          <div style="display: flex; justify-content: space-between; gap: 24px;">
            <span>入住率：</span>
            <span style="color: #2dd4bf; font-weight: 600;">${item.value}%</span>
          </div>
          <div style="display: flex; justify-content: space-between; gap: 24px;">
            <span>已预订：</span>
            <span>${dataItem?.booked ?? 0} / ${dataItem?.total ?? 0} 间</span>
          </div>
          <div style="display: flex; justify-content: space-between; gap: 24px;">
            <span>可售：</span>
            <span>${dataItem?.available ?? 0} 间</span>
          </div>
        `;
      }
    },
    grid: {
      top: 40,
      right: 40,
      bottom: 60,
      left: 60,
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: data.map(d => d.roomTypeName),
      axisLine: {
        lineStyle: {
          color: '#475569'
        }
      },
      axisLabel: {
        color: '#94a3b8',
        fontSize: 12,
        interval: 0,
        rotate: 20
      },
      axisTick: {
        show: false
      }
    },
    yAxis: {
      type: 'value',
      max: 100,
      axisLabel: {
        color: '#94a3b8',
        formatter: '{value}%'
      },
      splitLine: {
        lineStyle: {
          color: '#1e293b',
          type: 'dashed'
        }
      },
      axisLine: {
        show: false
      },
      axisTick: {
        show: false
      }
    },
    series: [
      {
        name: '入住率',
        type: 'bar',
        barWidth: '40%',
        data: data.map(d => d.occupancyRate),
        itemStyle: {
          borderRadius: [6, 6, 0, 0],
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: '#2dd4bf' },
              { offset: 0.5, color: '#14b8a6' },
              { offset: 1, color: '#0d9488' }
            ]
          }
        },
        emphasis: {
          itemStyle: {
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                { offset: 0, color: '#5eead4' },
                { offset: 0.5, color: '#2dd4bf' },
                { offset: 1, color: '#14b8a6' }
              ]
            },
            shadowBlur: 20,
            shadowColor: 'rgba(45, 212, 191, 0.5)'
          }
        },
        label: {
          show: true,
          position: 'top',
          color: '#2dd4bf',
          fontWeight: 600,
          fontSize: 12,
          formatter: '{c}%'
        },
        animationDelay: (idx: number) => idx * 100,
        animationEasing: 'elasticOut'
      }
    ],
    animationDuration: 1200
  };

  return (
    <div className="w-full h-full">
      <ReactECharts
        ref={chartRef}
        option={option}
        style={{ height: '100%', width: '100%' }}
        onEvents={{
          click: (params: any) => {
            if (onRoomTypeClick && data[params.dataIndex]) {
              onRoomTypeClick(data[params.dataIndex].roomTypeId);
            }
          }
        }}
      />
    </div>
  );
}
