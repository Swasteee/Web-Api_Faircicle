import { Bar, Pie } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend);

export function AdminOrdersStatusPie({ statusCounts }) {
  const data = {
    labels: statusCounts.map((s) => s._id.charAt(0).toUpperCase() + s._id.slice(1)),
    datasets: [
      {
        label: "Orders by Status",
        data: statusCounts.map((s) => s.count),
        backgroundColor: [
          "#388e3c", 
          "#1976d2", 
          "#e53935", 
          "#fbc02d", 
          "#8d5524", 
        ],
        borderWidth: 1,
      },
    ],
  };
  return <Pie data={data} />;
}

export function AdminTopArtisansBar({ topArtisans }) {
  const data = {
    labels: topArtisans.map((a) => a.artisan?.fullName || "-"),
    datasets: [
      {
        label: "Sales (Rs.)",
        data: topArtisans.map((a) => a.sales),
        backgroundColor: "#4b3b2b",
      },
    ],
  };
  return <Bar data={data} options={{ indexAxis: "y" }} />;
}

export function AdminTopProductsBar({ topProducts }) {
  const data = {
    labels: topProducts.map((p) => p.product?.title || "-"),
    datasets: [
      {
        label: "Sales (Rs.)",
        data: topProducts.map((p) => p.sales),
        backgroundColor: "#8d5524",
      },
    ],
  };
  return <Bar data={data} options={{ indexAxis: "y" }} />;
}
