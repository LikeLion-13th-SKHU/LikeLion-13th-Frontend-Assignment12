import React from "react";
import { useTrend } from "../context/TrendProvider";
import { Line } from "react-chartjs-2";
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
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export default function TrendChart() {
  const { chartData, loading, error } = useTrend();

  if (!chartData || !chartData.labels?.length) {
    return (
      <div className="bg-white rounded-2xl shadow p-6 mt-6 text-slate-500">
        {loading
          ? "데이터를 불러오는 중입니다..."
          : error
          ? `오류: ${error}`
          : '상단에서 키워드와 기간을 선택한 뒤 "분석하기"를 눌러주세요.'}
      </div>
    );
  }

  const data = {
    labels: chartData.labels,
    datasets: [
      {
        label: chartData.label,
        data: chartData.data,
        borderColor: "#3B82F6",
        backgroundColor: "#3B82F633",
        fill: true,
        tension: 0.3,
        pointRadius: 3,
        pointHoverRadius: 6,
        borderWidth: 2,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: "bottom", labels: { usePointStyle: true, padding: 20 } },
      title: {
        display: true,
        text: "키워드 뉴스 건수 트렌드",
        font: { size: 16, weight: "600" },
        padding: { bottom: 20 },
      },
      tooltip: { mode: "index", intersect: false },
    },
    scales: {
      y: {
        beginAtZero: true,
        title: { display: true, text: "뉴스 건수" },
        grid: { color: "#e2e8f0" },
      },
      x: {
        title: { display: true, text: "기간" },
        grid: { display: false },
      },
    },
  };

  return (
    <div className="bg-white rounded-2xl shadow p-6 mt-6">
      <div style={{ height: "450px" }}>
        <Line options={options} data={data} />
      </div>
    </div>
  );
}