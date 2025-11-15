import { useEffect, useRef } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  ChartOptions,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import annotationPlugin from 'chartjs-plugin-annotation';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  annotationPlugin
);

interface WaterData {
  time: number;
  value: number;
}

interface WaterChartProps {
  waterData: WaterData[];
}

export default function WaterChart({ waterData }: WaterChartProps) {
  const chartRef = useRef<ChartJS<'line'>>(null);

  const options: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: true,
    animation: {
      duration: 750,
      easing: 'easeInOutQuart',
    },
    interaction: {
      intersect: false,
      mode: 'index',
    },
    scales: {
      x: {
        title: { 
          display: true, 
          text: 'Time',
          color: '#4a5568',
          font: {
            size: 14,
            weight: 'bold',
            family: 'Inter'
          }
        },
        ticks: { 
          color: '#718096',
          font: {
            size: 12,
            family: 'Inter'
          },
          maxRotation: 0,
        },
        grid: { 
          display: true,
          color: 'rgba(0, 0, 0, 0.05)',
          lineWidth: 1,
        },
        border: {
          display: false,
        }
      },
      y: {
        min: 0,
        max: 1.5,
        title: { 
          display: true, 
          text: 'Water Level (m)',
          color: '#4a5568',
          font: {
            size: 14,
            weight: 'bold',
            family: 'Inter'
          }
        },
        ticks: { 
          color: '#718096',
          font: {
            size: 12,
            family: 'Inter'
          },
          callback: function(value) {
            return value + ' m';
          }
        },
        grid: { 
          display: true,
          color: 'rgba(0, 0, 0, 0.05)',
          lineWidth: 1,
        },
        border: {
          display: false,
        }
      },
    },
    plugins: {
      legend: { display: false },
      tooltip: {
        enabled: true,
        mode: 'nearest',
        intersect: false,
        backgroundColor: 'rgba(0, 0, 0, 0.85)',
        titleColor: '#fff',
        bodyColor: '#fff',
        borderColor: 'rgba(255, 255, 255, 0.2)',
        borderWidth: 1,
        padding: 12,
        cornerRadius: 8,
        displayColors: false,
        callbacks: {
          title: function (tooltipItems: any) {
            return 'Time: ' + tooltipItems[0].label;
          },
          label: function (tooltipItem: any) {
            return 'Level: ' + tooltipItem.formattedValue + ' m';
          },
        },
        titleFont: { 
          size: 13, 
          weight: 'bold',
          family: 'Inter'
        },
        bodyFont: { 
          size: 14,
          weight: 'normal',
          family: 'Inter'
        },
      },
      annotation: {
        annotations: {
          guideLineLow: {
            type: 'line',
            yMin: 0.7,
            yMax: 0.7,
            borderColor: 'rgba(245, 101, 101, 0.8)',
            borderWidth: 2,
            borderDash: [6, 4],
            label: {
              content: 'Low Limit (0.7m)',
              display: true,
              position: 'start',
              backgroundColor: 'rgba(245, 101, 101, 0.9)',
              color: '#fff',
              font: {
                size: 11,
                weight: 'bold',
                family: 'Inter'
              },
              padding: 6,
              borderRadius: 4,
            },
          },
          guideLineHigh: {
            type: 'line',
            yMin: 1.3,
            yMax: 1.3,
            borderColor: 'rgba(72, 187, 120, 0.8)',
            borderWidth: 2,
            borderDash: [6, 4],
            label: {
              content: 'High Limit (1.3m)',
              display: true,
              position: 'start',
              backgroundColor: 'rgba(72, 187, 120, 0.9)',
              color: '#fff',
              font: {
                size: 11,
                weight: 'bold',
                family: 'Inter'
              },
              padding: 6,
              borderRadius: 4,
            },
          },
        },
      },
    },
  };

  const labels = waterData.map((entry) =>
    new Date(entry.time).toLocaleTimeString('th-TH', {
      timeZone: 'Asia/Bangkok',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    })
  );

  const values = waterData.map((entry) => entry.value);

  const data = {
    labels,
    datasets: [
      {
        label: 'Water Level',
        data: values,
        fill: true,
        backgroundColor: (context: any) => {
          const ctx = context.chart.ctx;
          const gradient = ctx.createLinearGradient(0, 0, 0, 400);
          gradient.addColorStop(0, 'rgba(0, 212, 255, 0.5)');
          gradient.addColorStop(0.5, 'rgba(0, 153, 204, 0.3)');
          gradient.addColorStop(1, 'rgba(0, 102, 153, 0.05)');
          return gradient;
        },
        borderColor: 'rgb(0, 153, 204)',
        borderWidth: 3,
        tension: 0.4,
        pointRadius: 0,
        pointHoverRadius: 6,
        pointHoverBackgroundColor: 'rgb(0, 212, 255)',
        pointHoverBorderColor: '#fff',
        pointHoverBorderWidth: 2,
      },
    ],
  };

  return <Line ref={chartRef} options={options} data={data} />;
}
