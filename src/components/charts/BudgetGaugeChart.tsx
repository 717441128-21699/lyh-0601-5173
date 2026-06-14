import { useEffect, useRef } from 'react';
import ReactECharts from 'echarts-for-react';

interface BudgetGaugeChartProps {
  completionRate: number;
  monthRevenue?: number;
  monthBudget?: number;
  loading?: boolean;
}

export default function BudgetGaugeChart({
  completionRate,
  monthRevenue = 0,
  monthBudget = 0,
  loading
}: BudgetGaugeChartProps) {
  const chartRef = useRef<ReactECharts>(null);

  useEffect(() => {
    const chart = chartRef.current?.getEchartsInstance();
    if (chart) {
      chart.resize();
    }
  }, []);

  const getGaugeColor = (value: number) => {
    if (value >= 100) return '#10b981';
    if (value >= 80) return '#d4a853';
    if (value >= 60) return '#f59e0b';
    return '#ef4444';
  };

  const option = {
    series: [
      {
        type: 'gauge',
        startAngle: 210,
        endAngle: -30,
        min: 0,
        max: 100,
        splitNumber: 10,
        itemStyle: {
          color: getGaugeColor(completionRate),
          shadowColor: getGaugeColor(completionRate),
          shadowBlur: 20
        },
        progress: {
          show: true,
          roundCap: true,
          width: 16
        },
        pointer: {
          show: false
        },
        axisLine: {
          roundCap: true,
          lineStyle: {
            width: 16,
            color: [[1, '#1e293b']]
          }
        },
        axisTick: {
          splitNumber: 4,
          lineStyle: {
            width: 1,
            color: '#475569'
          },
          distance: -28,
          length: 6
        },
        splitLine: {
          length: 12,
          distance: -32,
          lineStyle: {
            width: 2,
            color: '#64748b'
          }
        },
        axisLabel: {
          distance: -48,
          color: '#64748b',
          fontSize: 10,
          formatter: '{value}%'
        },
        anchor: {
          show: false
        },
        title: {
          show: false
        },
        detail: {
          valueAnimation: true,
          width: '60%',
          lineHeight: 40,
          borderRadius: 8,
          offsetCenter: [0, '-5%'],
          fontSize: 36,
          fontWeight: 'bolder',
          formatter: (value: number) => value.toFixed(1) + '%',
          color: getGaugeColor(completionRate)
        },
        data: [
          {
            value: completionRate
          }
        ],
        animationDuration: 2000,
        animationEasing: 'elasticOut'
      }
    ],
    graphic: [
      {
        type: 'text',
        left: 'center',
        bottom: '28%',
        style: {
          text: '月度预算完成率',
          fontSize: 13,
          fill: '#94a3b8',
          textAlign: 'center'
        }
      },
      {
        type: 'text',
        left: 'center',
        bottom: '14%',
        style: {
          text: `已完成 ¥${(monthRevenue / 10000).toFixed(2)}万 / 目标 ¥${(monthBudget / 10000).toFixed(2)}万`,
          fontSize: 11,
          fill: '#64748b',
          textAlign: 'center'
        }
      }
    ]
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
