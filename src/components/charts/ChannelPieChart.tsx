import { useEffect, useRef } from 'react';
import ReactECharts from 'echarts-for-react';
import type { ChannelContribution } from '@/types';

interface ChannelPieChartProps {
  data: ChannelContribution[];
  loading?: boolean;
  onChannelClick?: (channelId: string) => void;
}

export default function ChannelPieChart({ data, loading, onChannelClick }: ChannelPieChartProps) {
  const chartRef = useRef<ReactECharts>(null);

  useEffect(() => {
    const chart = chartRef.current?.getEchartsInstance();
    if (chart) {
      chart.resize();
    }
  }, []);

  const totalRevenue = data.reduce((sum, d) => sum + d.revenue, 0);
  const totalBookings = data.reduce((sum, d) => sum + d.bookings, 0);

  const colorPalette = ['#3b82f6', '#d4a853', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

  const option = {
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(15, 23, 42, 0.95)',
      borderColor: '#3b6498',
      textStyle: {
        color: '#e2e8f0'
      },
      formatter: (params: any) => {
        const item = data[params.dataIndex];
        return `
          <div style="font-weight: 600; margin-bottom: 8px; color: ${params.color};">
            ${params.name}
          </div>
          <div style="display: flex; justify-content: space-between; gap: 24px; margin-bottom: 4px;">
            <span>收入：</span>
            <span style="font-weight: 600;">¥${item?.revenue?.toLocaleString() ?? 0}</span>
          </div>
          <div style="display: flex; justify-content: space-between; gap: 24px; margin-bottom: 4px;">
            <span>订单量：</span>
            <span style="font-weight: 600;">${item?.bookings ?? 0} 单</span>
          </div>
          <div style="display: flex; justify-content: space-between; gap: 24px;">
            <span>占比：</span>
            <span style="font-weight: 600;">${params.percent}%</span>
          </div>
        `;
      }
    },
    legend: {
      orient: 'vertical',
      right: 10,
      top: 'center',
      itemGap: 12,
      textStyle: {
        color: '#94a3b8',
        fontSize: 12
      },
      formatter: (name: string) => {
        const item = data.find(d => d.channelName === name);
        if (item) {
          return `${name}  ${item.percentage}%`;
        }
        return name;
      }
    },
    graphic: [
      {
        type: 'text',
        left: '30%',
        top: '40%',
        style: {
          text: '总营收',
          fontSize: 12,
          fill: '#94a3b8',
          textAlign: 'center'
        }
      },
      {
        type: 'text',
        left: '30%',
        top: '48%',
        style: {
          text: `¥${(totalRevenue / 10000).toFixed(1)}万`,
          fontSize: 22,
          fontWeight: 'bold',
          fill: '#d4a853',
          textAlign: 'center'
        }
      },
      {
        type: 'text',
        left: '30%',
        top: '58%',
        style: {
          text: `${totalBookings} 单`,
          fontSize: 12,
          fill: '#64748b',
          textAlign: 'center'
        }
      }
    ],
    series: [
      {
        name: '渠道贡献',
        type: 'pie',
        center: ['30%', '50%'],
        radius: ['50%', '72%'],
        avoidLabelOverlap: true,
        padAngle: 2,
        itemStyle: {
          borderRadius: 6,
          borderColor: '#0f172a',
          borderWidth: 3
        },
        label: {
          show: false,
          position: 'center'
        },
        emphasis: {
          scale: true,
          scaleSize: 10,
          label: {
            show: true,
            fontSize: 14,
            fontWeight: 'bold',
            color: '#e2e8f0',
            formatter: (params: any) => {
              return `{name|${params.name}}\n{val|${params.percent}%}`;
            },
            rich: {
              name: {
                fontSize: 13,
                color: '#94a3b8',
                lineHeight: 24
              },
              val: {
                fontSize: 20,
                fontWeight: 'bold',
                color: '#d4a853',
                lineHeight: 30
              }
            }
          },
          itemStyle: {
            shadowBlur: 20,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        },
        labelLine: {
          show: false
        },
        data: data.map((d, idx) => ({
          value: d.revenue,
          name: d.channelName,
          itemStyle: {
            color: colorPalette[idx % colorPalette.length]
          }
        })),
        animationType: 'scale',
        animationEasing: 'elasticOut',
        animationDelay: (idx: number) => idx * 80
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
            if (onChannelClick && data[params.dataIndex]) {
              onChannelClick(data[params.dataIndex].channelId);
            }
          }
        }}
      />
    </div>
  );
}
