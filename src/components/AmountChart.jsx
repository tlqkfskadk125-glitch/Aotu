import React from "react";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  LineElement,
  CategoryScale,
  LinearScale,
  PointElement,
  Tooltip,
  Legend
} from "chart.js";

ChartJS.register(LineElement, CategoryScale, LinearScale, PointElement, Tooltip, Legend);

const data = {
  labels: ["12:00", "12:05", "12:10", "12:15", "12:20", "12:25", "12:30"],
  datasets: [
    {
      label: "금액 변화",
      data: [2997000, 2998000, 2996000, 2999000, 2995000, 2997000, 2999000],
      fill: false,
      borderColor: "#21cbf3",
      backgroundColor: "#21cbf3",
      tension: 0.3,
      pointRadius: 2,
    },
  ],
};

const options = {
  responsive: true,
  plugins: {
    legend: { display: false },
    tooltip: { enabled: true },
  },
  scales: {
    x: {
      grid: { display: false },
      ticks: { color: "#b0b8c1" },
    },
    y: {
      grid: { color: "#23242a" },
      ticks: { color: "#b0b8c1" },
    },
  },
};


function AmountChart() {
  return (
    <div style={{width: '100%', height: '48px'}}>
      <Line data={data} options={options} />
    </div>
  );
}

export default AmountChart;
