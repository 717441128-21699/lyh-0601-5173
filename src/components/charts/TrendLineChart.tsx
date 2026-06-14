import { useEffect, useRef } from 'react';
import ReactECharts from 'echarts-for-react';
import type { OccupancyTrendPoint } from '@/types';

interface TrendLineChartProps {
  data: OccupancyTrendPoint[];
  loading?: boolean;
  budgetOccupancy?: number;
  budgetADR?: number;
  budgetRevPAR?: number;
}

export default function TrendLineChart({
  data,
  loading,
  budgetOccupancy = 85,
  budgetADR = 600,
  budgetRevPAR = 480
}: TrendLineChartProps) {
  const chartRef = useRef<ReactECharts>(null);

  useEffect(() => {
    const chart = chartRef.current?.getEchartsInstance();
    if (chart) {
      chart.resize();
    }
  }, []);

  const dates = data.map(d => d.date.slice(5));
  const occupancyRates = data.map(d => d.occupancyRate);
  const adrs = data.map(d => d.adr);
  const revpars = data.map(d => d.revpar);

  const option = {
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(15, 23, 42, 0.95)',
      borderColor: '#3b6498',
      textStyle: {
        color: '#e2e8f0'
      },
      axisPointer: {
        type: 'cross',
        crossStyle: {
          color: '#64748b'
        },
        lineStyle: {
          color: '#64748b',
          type: 'dashed'
        }
      }
    },
    legend: {
      data: ['入住率', 'ADR', 'RevPAR', '入住率预算'],
      textStyle: {
        color: '#94a3b8'
      },
      top: 10,
      right: 20,
      itemGap: 20
    },
    grid: {
      top: 60,
      right: 60,
      bottom: 60,
      left: 60,
      containLabel: true
    },
    xAxis: [
      {
        type: 'category',
        data: dates,
        axisPointer: {
          type: 'shadow'
        },
        axisLine: {
          lineStyle: {
            color: '#475569'
          }
        },
        axisLabel: {
          color: '#94a3b8',
          fontSize: 11
        },
        axisTick: {
          show: false
        }
      }
    ],
    yAxis: [
      {
        type: 'value',
        name: '入住率 (%)',
        min: 0,
        max: 100,
        interval: 20,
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
        nameTextStyle: {
          color: '#94a3b8',
          fontSize: 12,
          padding: [0, 0, 0, -30]
        },
        axisLine: {
          show: false
        },
        axisTick: {
          show: false
        }
      },
      {
        type: 'value',
        name: '金额 (¥)',
        min: 0,
        axisLabel: {
          color: '#94a3b8',
          formatter: '¥{value}'
        },
        splitLine: {
          show: false
        },
        nameTextStyle: {
          color: '#94a3b8',
          fontSize: 12,
          padding: [0, -30, 0, 0]
        },
        axisLine: {
          show: false
        },
        axisTick: {
          show: false
        }
      }
    ],
    series: [
      {
        name: '入住率',
        type: 'line',
        yAxisIndex: 0,
        smooth: true,
        symbol: 'circle',
        symbolSize: 6,
        data: occupancyRates,
        lineStyle: {
          width: 3,
          color: '#3b82f6'
        },
        itemStyle: {
          color: '#3b82f6',
          borderColor: '#1e293b',
          borderWidth: 2
        },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(59, 130, 246, 0.35)' },
              { offset: 1, color: 'rgba(59, 130, 246, 0.02)' }
            ]
          }
        },
        emphasis: {
          focus: 'series',
          itemStyle: {
            shadowBlur: 10,
            shadowColor: 'rgba(59, 130, 246, 0.5)'
          }
        },
        animationDelay: (idx: number) => idx * 30,
        animationEasing: 'cubicOut'
      },
      {
        name: '入住率预算',
        type: 'line',
        yAxisIndex: 0,
        data: new Array(data.length).fill(budgetOccupancy),
        lineStyle: {
          width: 2,
          color: '#f59e0b',
          type: 'dashed'
        },
        symbol: 'none',
        silent: true
      },
      {
        name: 'ADR',
        type: 'line',
        yAxisIndex: 1,
        smooth: true,
        symbol: 'circle',
        symbolSize: 6,
        data: adrs,
        lineStyle: {
          width: 3,
          color: '#d4a853'
        },
        itemStyle: {
          color: '#d4a853',
          borderColor: '#1e293b',
          borderWidth: 2
        },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(212, 168, 83, 0.25)' },
              { offset: 1, color: 'rgba(212, 168, 83, 0.02)' }
            ]
          }
        },
        emphasis: {
          focus: 'series',
          itemStyle: {
            shadowBlur: 10,
            shadowColor: 'rgba(212, 168, 83, 0.5)'
          }
        }
      },
      {
        name: 'RevPAR',
        type: 'line',
        yAxisIndex: 1,
        smooth: true,
        symbol: 'circle',
        symbolSize: 6,
        data: revpars,
        lineStyle: {
          width: 3,
          color: '#10b981'
        },
        itemStyle: {
          color: '#10b981',
          borderColor: '#1e293b',
          borderWidth: 2
        },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(16, 185, 129, 0.25)' },
              { offset: 1, color: 'rgba(16, 185, 129, 0.02)' }
            ]
          }
        },
        emphasis: {
          focus: 'series',
          itemStyle: {
            shadowBlur: 10,
            shadowColor: 'rgba(16, 185, 129, 0.5)'
          }
        }
      }
    ],
    animationDuration: 1500
  };

  return (
    <div className="w-full h-full">
      <ReactECharts
        ref={chartRef}
        option={option}
        style={{ height: '100%', width: '100%' }}
      />
    </div>
  );
}
