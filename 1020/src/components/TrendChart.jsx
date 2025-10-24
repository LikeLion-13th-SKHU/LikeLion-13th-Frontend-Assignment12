import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Title,
} from "chart.js";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend, Title);

export default function TrendChart({
  startDate = "2024-01-01",
  endDate = "2024-12-31",
  timeUnit = "month",         
  category = "50000000",      
  keywordGroups = [
    { name: "아이폰", params: ["아이폰"] },
    { name: "갤럭시", params: ["갤럭시"] },
  ],
}) {
  const [chartData, setChartData] = useState({ labels: [], datasets: [] });
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  const cleanedKeywords = useMemo(
    () =>
      (keywordGroups || [])
        .map(g => ({
          name: String(g.name || "").trim(),
          params: (g.params || []).map(p => String(p).trim()),
        }))
        .filter(g => g.name && g.params.length && g.params[0]),
    [keywordGroups]
  );

  useEffect(() => {
    const fetchTrend = async () => {
      setChartData({ labels: [], datasets: [] });
      setErr("");
      setLoading(true);

      try {
        if (!cleanedKeywords.length) {
          setErr("키워드를 1개 이상 입력하세요.");
          return;
        }

        const body = {
          startDate,
          endDate,
          timeUnit,
          category, 
          keyword: cleanedKeywords.map(g => ({ name: g.name, param: g.params })), 
        };

        const { data } = await axios.post("/v1/datalab/shopping/category/keywords", body, {
          headers: {
            "X-Naver-Client-Id": import.meta.env.VITE_NAVER_CLIENT_ID,
            "X-Naver-Client-Secret": import.meta.env.VITE_NAVER_CLIENT_SECRET,
            "Content-Type": "application/json",
          },
        });

        const results = data?.results ?? [];
        if (!results.length || !results[0]?.data?.length) {
          setErr("해당 조건에 데이터가 없습니다. 카테고리·기간·키워드를 바꿔보세요.");
          return;
        }

        const labels = results[0].data.map(d => d.period);
        const datasets = results.map((r, i) => ({
          label: r.title || (r.keyword?.[0] ?? `Series ${i + 1}`),
          data: r.data.map(d => d.ratio),
          tension: 0.25,
          pointRadius: 2,
        }));

        setChartData({ labels, datasets });
      } catch (e) {
        console.error(e);
        setErr(
          e?.response?.data?.message ||
          e?.response?.statusText ||
          e?.message ||
          "요청 실패"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchTrend();
  }, [startDate, endDate, timeUnit, category, JSON.stringify(cleanedKeywords)]);

  const options = useMemo(() => ({
    responsive: true,
    plugins: {
      legend: { position: "top" },
      title: { display: true, text: `쇼핑인사이트 키워드 트렌드 (${timeUnit})` },
    },
    scales: {
      y: { title: { display: true, text: "상대지수 (ratio)" } },
    },
  }), [timeUnit]);

  return (
    <div className="chart-card" style={{ padding: 24 }}>
      {loading && <p className="state-msg">불러오는 중…</p>}
      {!loading && err && <p className="state-msg" style={{ color: "crimson" }}>{err}</p>}
      {!loading && !err && chartData.labels.length > 0 && (
        <Line key={JSON.stringify(chartData)} data={chartData} options={options} />
      )}
    </div>
  );
}
