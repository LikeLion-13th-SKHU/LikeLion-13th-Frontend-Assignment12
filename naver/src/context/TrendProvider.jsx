import React, { createContext, useContext, useState } from "react";
import axios from "axios";

const TrendContext = createContext(null);
export const useTrend = () => {
  const ctx = useContext(TrendContext);
  if (!ctx) throw new Error("useTrend must be used within TrendProvider");
  return ctx;
};

// 날짜 비교
const toMidnight = (d) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

// 월요일을 기준으로 시작
const toMonday = (date) => {
  const t = new Date(date);
  const day = t.getDay(); // 0~6
  const diff = t.getDate() - day + (day === 0 ? -6 : 1); // 월요일
  t.setDate(diff);
  t.setHours(0, 0, 0, 0);
  return t;
};

// 버킷(label)으로 묶어서 개수 세기
const toBucket = (dateInput, timeUnit = "month") => {
  const d = new Date(dateInput);
  if (isNaN(d)) return "";
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");

  if (timeUnit === "day") return `${y}-${m}-${dd}`;
  if (timeUnit === "week") {
    const t = toMonday(d);
    return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(
      t.getDate()
    ).padStart(2, "0")}`;
  }
  return `${y}-${m}`;
};

// 기간 전체 라벨 생성
function makeRangeLabels(startDate, endDate, timeUnit) {
  const s = new Date(startDate);
  const e = new Date(endDate);
  s.setHours(0, 0, 0, 0);
  e.setHours(0, 0, 0, 0);

  const labels = [];

  if (timeUnit === "day") {
    for (let d = new Date(s); d <= e; d.setDate(d.getDate() + 1)) {
      labels.push(
        `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
          d.getDate()
        ).padStart(2, "0")}`
      );
    }
    return labels;
  }

  if (timeUnit === "week") {
    let d = toMonday(s);
    const endMonday = toMonday(e);
    while (d <= endMonday) {
      labels.push(
        `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
          d.getDate()
        ).padStart(2, "0")}`
      );
      d.setDate(d.getDate() + 7);
    }
    return labels;
  }

  // month
  const d = new Date(s.getFullYear(), s.getMonth(), 1);
  const end = new Date(e.getFullYear(), e.getMonth(), 1);
  while (d <= end) {
    labels.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`);
    d.setMonth(d.getMonth() + 1);
  }
  return labels;
}

// 정렬
function decideUnitAndSort(startDate, endDate, timeUnit) {
  if (timeUnit) { // 사용자가 직접 정했을 때
    return { unit: timeUnit, sort: timeUnit === "month" ? "sim" : "date" };
  }

  // timeUnit이 안 넘어오면 기간 길이로 한 번만 결정
  const s = new Date(startDate);
  const e = new Date(endDate);
  const days = Math.max(1, Math.round((e - s) / (1000 * 60 * 60 * 24)));
  const unit = days <= 60 ? "day" : days <= 180 ? "week" : "month";
  return { unit, sort: unit === "month" ? "sim" : "date" };
}

export function TrendProvider({ children }) {
  const [chartData, setChartData] = useState(null); // { labels, data, label, meta }
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // 단일 키워드 뉴스 수집 (최대 1000건)
  const getNewsCounts = async ({ keyword, startDate, endDate, timeUnit, sort }) => {
    const headers = {
      "X-Naver-Client-Id": import.meta.env.VITE_NAVER_CLIENT_ID,
      "X-Naver-Client-Secret": import.meta.env.VITE_NAVER_CLIENT_SECRET,
    };

    let all = [];
    let start = 1;

    for (let page = 0; page < 10; page++) {
      const { data } = await axios.get("/v1/search/news.json", {
        headers,
        params: { query: keyword, display: 100, start, sort },
      });

      const items = data?.items ?? [];
      if (!items.length) break;

      all = all.concat(items);

      const lastDate = new Date(items[items.length - 1]?.pubDate);
      if (!isNaN(lastDate) && lastDate < new Date(startDate)) break;

      if (items.length < 100) break;
      start += 100;
    }

    const s0 = toMidnight(new Date(startDate));
    const e0 = toMidnight(new Date(endDate));
    const bucketMap = new Map();

    all.forEach(({ pubDate }) => {
      const d = new Date(pubDate);
      if (isNaN(d)) return;
      const dn = toMidnight(d);
      if (dn < s0 || dn > e0) return;

      const key = toBucket(d, timeUnit);
      bucketMap.set(key, (bucketMap.get(key) || 0) + 1);
    });

    return bucketMap;
  };

  // 수업 시간 때 사용했던 내용
  const fetchTrendData = async ({ keyword, startDate, endDate, timeUnit }) => {
    setLoading(true);
    setError(null);
    setChartData(null);

    try {
      const kw = (keyword || "").trim();
      if (!kw) {
        setError("키워드를 입력해 주세요.");
        setLoading(false);
        return;
      }

      const { unit, sort } = decideUnitAndSort(startDate, endDate, timeUnit);

      // 1회 수집
      const bucketMap = await getNewsCounts({
        keyword: kw,
        startDate,
        endDate,
        timeUnit: unit,
        sort,
      });

      // 연속 라벨 + 0 채우기
      const labels = makeRangeLabels(startDate, endDate, unit);
      const data = labels.map((k) => bucketMap.get(k) || 0);

      // 합계 0이면 안내 (정책상 최신 1000건 제한...)
      const sum = data.reduce((a, b) => a + b, 0);
      if (sum === 0) {
        setError(
          "선택한 기간에 해당하는 뉴스가 없거나, API가 제공하는 최신 1000건 범위를 벗어났습니다. 기간을 더 최근으로 좁혀보세요."
        );
      }

      setChartData({
        labels,
        data,
        label: `${kw} 뉴스 건수`,
        meta: { appliedUnit: unit, appliedSort: sort },
      });
    } catch (e) {
      setError(
        e?.response
          ? `API 오류 (Status ${e.response.status}): ${
              e.response.data?.errorMessage || "요청 실패"
            }`
          : e?.message || "요청 실패"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <TrendContext.Provider value={{ chartData, loading, error, fetchTrendData }}>
      {children}
    </TrendContext.Provider>
  );
}