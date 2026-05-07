import React from 'react';
import ReactECharts from 'echarts-for-react';
import Draggable from 'react-draggable';
import './PieChartWidget.css';

const PieChartWidget = ({ stats }) => {
  const option = {
    backgroundColor: 'transparent',
    title: {
      text: 'Solar Site Performance Distribution',
      left: 'center',
      top: 10,
      textStyle: {
        color: '#f5f5f5',
        fontSize: 18,
        fontFamily: 'Outfit'
      }
    },
    tooltip: {
      trigger: 'item',
      formatter: '{b} : {c} ({d}%)',
      backgroundColor: 'rgba(22, 22, 22, 0.95)',
      borderColor: '#262626',
      textStyle: {
        color: '#f5f5f5'
      }
    },
    legend: {
      orient: 'horizontal',
      bottom: '10',
      selectedMode: false, // Prevent items from disappearing on click
      textStyle: {
        color: '#a3a3a3'
      }
    },
    series: [
      {
        name: 'Metrics',
        type: 'pie',
        radius: [30, 100], // Reduced radii
        center: ['50%', '45%'],
        roseType: 'area',
        itemStyle: {
          borderRadius: 8
        },
        label: {
          show: true,
          formatter: '{b}: {d}%',
          color: '#f5f5f5',
          fontSize: 12,
          fontFamily: 'Inter'
        },
        labelLine: {
          show: true,
          lineStyle: {
            color: 'rgba(255, 255, 255, 0.3)'
          },
          smooth: 0.2,
          length: 10,
          length2: 20
        },
        data: [
          { value: stats?.total || 0, name: 'Total Candidates', itemStyle: { color: '#6366f1' } },
          { value: stats?.total * 3 || 0, name: 'AI Nudges Sent', itemStyle: { color: '#8b5cf6' } },
          { value: Math.round(stats?.avgEngagementScore || 100), name: 'Engagement Index', itemStyle: { color: '#10b981' } },
          { value: stats?.unresponsive || 0, name: 'Unresponsive', itemStyle: { color: '#f59e0b' } }
        ],
        animationType: 'scale',
        animationEasing: 'elasticOut',
        animationDelay: function (idx) {
          return Math.random() * 200;
        }
      }
    ]
  };

  return (
    <div className="pie-chart-widget-container glass-panel">
      <div className="chart-wrapper">
        <ReactECharts 
          option={option} 
          style={{ height: '320px', width: '100%' }}
          opts={{ renderer: 'svg' }}
        />
      </div>
    </div>
  );
};

export default PieChartWidget;
