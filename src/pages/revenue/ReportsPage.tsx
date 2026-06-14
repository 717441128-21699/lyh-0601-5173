import { useState } from 'react';
import {
  Tabs, Button, Form, Select, DatePicker, Checkbox, Radio,
  Input, Switch, Upload, message, Space, Tag, Divider
} from 'antd';
import {
  FileDown, FileText, Mail, Calendar, BarChart2,
  PieChart as PieIcon, Filter, Download, Send, Eye, FileSpreadsheet, File
} from 'lucide-react';
import dayjs from 'dayjs';
import ReactECharts from 'echarts-for-react';

const { RangePicker } = DatePicker;

const ReportsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState('monthly');
  const [exporting, setExporting] = useState(false);
  const [configForm] = Form.useForm();

  const chartPreviewOption = {
    backgroundColor: 'transparent',
    tooltip: { trigger: 'axis', backgroundColor: 'rgba(15,23,42,0.95)', textStyle: { color: '#cbd5e1' } },
    grid: { left: 30, right: 10, top: 10, bottom: 25 },
    xAxis: {
      type: 'category',
      data: ['1月', '2月', '3月', '4月', '5月', '6月'],
      axisLabel: { color: '#94a3b8', fontSize: 9 },
      axisLine: { lineStyle: { color: '#334155' } }
    },
    yAxis: {
      type: 'value',
      axisLabel: { color: '#94a3b8', fontSize: 9, formatter: (v: number) => v >= 10000 ? `${v / 10000}万` : `${v}` },
      axisLine: { lineStyle: { color: '#334155' } },
      splitLine: { lineStyle: { color: '#1e293b' } }
    },
    series: [
      {
        type: 'line', smooth: true, data: [1980000, 2050000, 2750000, 2520000, 2980000, 2950000],
        lineStyle: { color: '#d4a853', width: 2 }, itemStyle: { color: '#d4a853' }, showSymbol: false,
        areaStyle: { color: 'rgba(212,168,83,0.2)' }
      }
    ]
  };

  const piePreviewOption = {
    backgroundColor: 'transparent',
    tooltip: { trigger: 'item', backgroundColor: 'rgba(15,23,42,0.95)', textStyle: { color: '#cbd5e1' } },
    legend: { bottom: 0, textStyle: { color: '#94a3b8', fontSize: 9 }, itemWidth: 10, itemHeight: 10 },
    series: [{
      type: 'pie', radius: ['40%', '65%'], center: ['50%', '42%'],
      itemStyle: { borderColor: '#1e293b', borderWidth: 2, borderRadius: 4 },
      label: { show: false },
      data: [
        { value: 58, name: '携程', itemStyle: { color: '#3b82f6' } },
        { value: 42, name: '美团', itemStyle: { color: '#10b981' } },
        { value: 30, name: '飞猪', itemStyle: { color: '#a855f7' } },
        { value: 22, name: 'Booking', itemStyle: { color: '#f59e0b' } },
        { value: 35, name: '其他', itemStyle: { color: '#d4a853' } }
      ]
    }]
  };

  const reportTabs = [
    { key: 'monthly', label: '月度收益报告', icon: BarChart2 },
    { key: 'daily', label: '每日经营简报', icon: FileText },
    { key: 'channel', label: '渠道分析报告', icon: PieIcon },
    { key: 'roomtype', label: '房型贡献报告', icon: FileSpreadsheet }
  ];

  const handleExport = (format: 'pdf' | 'excel') => {
    setExporting(true);
    setTimeout(() => {
      setExporting(false);
      message.success(`${format.toUpperCase()} 报告已开始下载`);
    }, 1500);
  };

  const handleSendEmail = () => {
    message.success('报告已发送至您的邮箱');
  };

  return (
    <div className="min-h-screen bg-primary-950 p-6 space-y-5 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-3">
          <FileDown className="w-7 h-7 text-gold-400" />
          报告导出中心
        </h1>
        <p className="text-slate-500 mt-1.5">生成并导出各类经营报告</p>
      </div>

      <div className="bg-panel rounded-xl border border-slate-700/50 shadow-card overflow-hidden">
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          className="reports-tabs px-5 pt-3"
          items={reportTabs.map(tab => ({
            key: tab.key,
            label: (
              <span className="flex items-center gap-1.5">
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </span>
            )
          }))}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-panel rounded-xl border border-slate-700/50 shadow-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <Eye className="w-5 h-5 text-gold-400" />
              报告预览
            </h3>
            <div className="flex items-center gap-1">
              {[1, 2, 3].map(p => (
                <span
                  key={p}
                  className={cn(
                    'w-6 h-6 rounded text-xs flex items-center justify-center transition',
                    p === 1 ? 'bg-gold-500 text-slate-900 font-bold' : 'bg-slate-700/50 text-slate-500'
                  )}
                >
                  {p}
                </span>
              ))}
            </div>
          </div>

          <div className="bg-gradient-to-br from-slate-200 to-slate-300 rounded-lg p-6 shadow-inner">
            <div className="bg-white rounded-lg shadow-lg p-6 min-h-[560px] text-slate-800">
              <div className="flex items-start justify-between mb-5 pb-4 border-b border-slate-200">
                <div>
                  <h2 className="text-xl font-bold text-slate-900 font-serif">
                    {reportTabs.find(t => t.key === activeTab)?.label}
                  </h2>
                  <p className="text-sm text-slate-500 mt-1">
                    统计周期：2025年1月1日 - 2025年6月30日
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    生成时间：{dayjs().format('YYYY年MM月DD日 HH:mm:ss')}
                  </p>
                </div>
                <div className="text-right">
                  <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center">
                    <File className="w-6 h-6 text-white" />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 mb-5">
                {[
                  { label: '总收入', value: '¥152.3万', color: '#d4a853' },
                  { label: '入住率', value: '78.6%', color: '#10b981' },
                  { label: 'ADR', value: '¥518', color: '#3b82f6' }
                ].map((kpi, i) => (
                  <div key={i} className="bg-slate-50 rounded-lg p-3 border border-slate-100">
                    <div className="text-xs text-slate-500 mb-1">{kpi.label}</div>
                    <div className="text-lg font-bold" style={{ color: kpi.color }}>{kpi.value}</div>
                  </div>
                ))}
              </div>

              <div className="mb-5">
                <div className="text-sm font-semibold text-slate-700 mb-2">收入趋势</div>
                <div className="h-40 bg-slate-50 rounded-lg border border-slate-100 p-2">
                  <ReactECharts option={chartPreviewOption} style={{ height: '100%' }} />
                </div>
              </div>

              {activeTab === 'channel' && (
                <div className="mb-5">
                  <div className="text-sm font-semibold text-slate-700 mb-2">渠道占比</div>
                  <div className="h-44 bg-slate-50 rounded-lg border border-slate-100 p-2">
                    <ReactECharts option={piePreviewOption} style={{ height: '100%' }} />
                  </div>
                </div>
              )}

              <div>
                <div className="text-sm font-semibold text-slate-700 mb-2">明细数据</div>
                <table className="w-full text-xs">
                  <thead>
                    <tr className="bg-slate-100">
                      <th className="px-3 py-2 text-left text-slate-600">项目</th>
                      <th className="px-3 py-2 text-right text-slate-600">预算</th>
                      <th className="px-3 py-2 text-right text-slate-600">实际</th>
                      <th className="px-3 py-2 text-right text-slate-600">完成率</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      { name: '房费收入', budget: '135万', actual: '152.3万', rate: '112.8%' },
                      { name: '餐饮收入', budget: '38万', actual: '42.8万', rate: '112.6%' },
                      { name: '其他收入', budget: '18万', actual: '19.7万', rate: '109.4%' },
                      { name: '合计', budget: '191万', actual: '214.8万', rate: '112.5%' }
                    ].map((row, i) => (
                      <tr key={i} className="border-b border-slate-100">
                        <td className="px-3 py-2 text-slate-700 font-medium">{row.name}</td>
                        <td className="px-3 py-2 text-right text-slate-600">{row.budget}</td>
                        <td className="px-3 py-2 text-right font-bold text-slate-900">{row.actual}</td>
                        <td className={cn('px-3 py-2 text-right font-semibold', row.rate.startsWith('1') && row.rate !== '100%' ? 'text-emerald-600' : 'text-slate-700')}>
                          {row.rate}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-200 flex items-center justify-between text-xs text-slate-400">
                <span>© 2025 酒店收益管理系统</span>
                <span>第 1 页 / 共 3 页</span>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-5">
          <div className="bg-panel rounded-xl border border-slate-700/50 shadow-card p-5">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2 mb-4">
              <Filter className="w-5 h-5 text-gold-400" />
              参数配置
            </h3>
            <Form form={configForm} layout="vertical">
              <div className="grid grid-cols-2 gap-3">
                <Form.Item
                  label={<span className="text-slate-300">报告周期</span>}
                  name="period"
                  initialValue="month"
                >
                  <Select
                    options={[
                      { label: '本月', value: 'month' },
                      { label: '上月', value: 'lastMonth' },
                      { label: '本季度', value: 'quarter' },
                      { label: '本年度', value: 'year' },
                      { label: '自定义', value: 'custom' }
                    ]}
                  />
                </Form.Item>
                <Form.Item
                  label={<span className="text-slate-300">自定义日期</span>}
                  name="dateRange"
                >
                  <RangePicker className="!w-full" />
                </Form.Item>
              </div>

              <Form.Item
                label={<span className="text-slate-300">数据维度</span>}
                name="dimensions"
                initialValue={['revenue', 'occupancy', 'adr', 'revpar']}
              >
                <Checkbox.Group
                  className="grid grid-cols-2 gap-y-2"
                  options={[
                    { label: '收入数据', value: 'revenue' },
                    { label: '入住率', value: 'occupancy' },
                    { label: 'ADR 平均房价', value: 'adr' },
                    { label: 'RevPAR', value: 'revpar' },
                    { label: '渠道分析', value: 'channel' },
                    { label: '房型分析', value: 'roomtype' }
                  ]}
                />
              </Form.Item>

              <div className="space-y-3 py-3">
                <div className="flex items-center justify-between">
                  <span className="text-slate-300">包含图表</span>
                  <Switch defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-300">包含明细数据</span>
                  <Switch defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-300">显示对比数据</span>
                  <Switch defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-300">添加水印</span>
                  <Switch />
                </div>
              </div>

              <Divider className="!my-4 !border-slate-700/50" />

              <Form.Item
                label={<span className="text-slate-300">导出格式</span>}
                name="format"
                initialValue="pdf"
              >
                <Radio.Group className="w-full">
                  <Radio.Button value="pdf" className="!flex-1 !text-center !rounded-l-lg">
                    <File className="w-4 h-4 inline mr-1" /> PDF
                  </Radio.Button>
                  <Radio.Button value="excel" className="!flex-1 !text-center !rounded-r-lg !-ml-px">
                    <FileSpreadsheet className="w-4 h-4 inline mr-1" /> Excel
                  </Radio.Button>
                </Radio.Group>
              </Form.Item>
            </Form>
          </div>

          <div className="bg-panel rounded-xl border border-slate-700/50 shadow-card p-5">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2 mb-4">
              <Download className="w-5 h-5 text-gold-400" />
              导出 & 发送
            </h3>

            <div className="space-y-3 mb-5">
              <Form.Item
                label={<span className="text-slate-300 text-sm">收件邮箱</span>}
                className="!mb-3"
              >
                <Input placeholder="多个邮箱用逗号分隔" prefix={<Mail className="w-4 h-4 text-slate-500" />} />
              </Form.Item>
              <Checkbox defaultChecked>发送时抄送我的邮箱</Checkbox>
            </div>

            <div className="space-y-3">
              <Button
                block
                type="primary"
                size="large"
                icon={<Download className="w-4 h-4" />}
                onClick={() => handleExport('pdf')}
                loading={exporting}
                className="!h-12 !text-base"
              >
                导出 PDF 报告
              </Button>
              <Button
                block
                size="large"
                icon={<FileSpreadsheet className="w-4 h-4" />}
                onClick={() => handleExport('excel')}
                loading={exporting}
                className="!h-12 !text-base !bg-emerald-600 !border-emerald-600 !text-white hover:!bg-emerald-500"
              >
                导出 Excel 表格
              </Button>
              <Button
                block
                size="large"
                icon={<Send className="w-4 h-4" />}
                onClick={handleSendEmail}
                className="!h-12 !text-base"
              >
                发送至邮箱
              </Button>
            </div>
          </div>

          <div className="bg-panel rounded-xl border border-slate-700/50 shadow-card p-5">
            <h4 className="text-sm font-semibold text-slate-300 flex items-center gap-2 mb-3">
              <Calendar className="w-4 h-4 text-gold-400" />
              最近导出记录
            </h4>
            <div className="space-y-2">
              {[
                { name: '2025年6月月度收益报告.pdf', time: '2025-06-30 18:42', type: 'PDF' },
                { name: '渠道分析报告_2025Q2.xlsx', time: '2025-06-28 14:15', type: 'Excel' },
                { name: '每日经营简报_0630.pdf', time: '2025-06-30 09:00', type: 'PDF' }
              ].map((r, i) => (
                <div key={i} className="flex items-center justify-between py-2 px-3 rounded-lg hover:bg-slate-800/40 transition">
                  <div className="flex items-center gap-3">
                    <Tag color={r.type === 'PDF' ? 'red' : 'green'} className="!m-0 !text-xs">
                      {r.type}
                    </Tag>
                    <span className="text-sm text-slate-300">{r.name}</span>
                  </div>
                  <span className="text-xs text-slate-500">{r.time}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .reports-tabs .ant-tabs-nav { margin-bottom: 0 !important; }
        .reports-tabs .ant-tabs-tab { color: #94a3b8 !important; }
        .reports-tabs .ant-tabs-tab-active { color: #d4a853 !important; }
        .reports-tabs .ant-tabs-ink-bar { background: #d4a853 !important; }
        .reports-tabs .ant-tabs-tab:hover { color: #cbd5e1 !important; }
        .ant-form-item-label > label { color: #cbd5e1 !important; }
        .ant-select-selector, .ant-picker, .ant-input {
          background: #1e293b !important;
          border-color: #334155 !important;
          color: #cbd5e1 !important;
        }
        .ant-radio-button-wrapper {
          background: #1e293b !important;
          border-color: #334155 !important;
          color: #cbd5e1 !important;
        }
        .ant-radio-button-wrapper-checked {
          background: #d4a853 !important;
          border-color: #d4a853 !important;
          color: #0f172a !important;
        }
        .ant-checkbox-wrapper { color: #cbd5e1 !important; }
        .ant-btn-primary { background: #d4a853 !important; }
        .ant-btn-primary:hover { background: #c4953b !important; }
      `}</style>
    </div>
  );
};

function cn(...inputs: (string | undefined | false | null)[]) {
  return inputs.filter(Boolean).join(' ');
}

export default ReportsPage;
