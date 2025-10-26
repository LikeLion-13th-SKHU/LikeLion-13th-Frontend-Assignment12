import React, { useState } from "react";
import { useTrend } from "../context/TrendProvider";

export default function SearchPage() {
  const [keyword, setKeyword] = useState("아이폰");
  const [startDate, setStartDate] = useState("2025-01-01");
  const [endDate, setEndDate] = useState(new Date().toISOString().slice(0, 10));
  const [timeUnit, setTimeUnit] = useState("month");

  const { fetchTrendData, loading } = useTrend();

  const handleAnalyze = () => {
    fetchTrendData({ keyword, startDate, endDate, timeUnit });
  };

  const dateInvalid =
    !startDate || !endDate || new Date(startDate) > new Date(endDate);

  return (
    <div className="bg-white rounded-2xl shadow p-6 md:p-7 border border-slate-100">
      <h2 className="text-lg md:text-xl font-semibold text-slate-800">
        조회 조건 설정
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 md:gap-5 mt-4">
        {/* 키워드 */}
        <div className="md:col-span-2 flex flex-col">
          <label className="text-sm font-medium text-slate-600 mb-1">
            키워드
          </label>
          <input
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="예: 아이폰"
            className="rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        {/* 단위(기간별) */}
        <div className="flex flex-col">
          <label className="text-sm font-medium text-slate-600 mb-1">
            분석 단위
          </label>
          <select
            value={timeUnit}
            onChange={(e) => setTimeUnit(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:ring-2 focus:ring-indigo-500"
          >
            <option value="day">일간</option>
            <option value="week">주간</option>
            <option value="month">월간</option>
          </select>
        </div>

        {/* 1개월 고정 */}
        <div className="flex items-end gap-2">
          <button
            type="button"
            onClick={() => {
              const end = new Date();
              const start = new Date();
              start.setMonth(end.getMonth() - 1);
              setEndDate(end.toISOString().slice(0, 10));
              setStartDate(start.toISOString().slice(0, 10));
              setTimeUnit("day");
            }}
            className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm hover:bg-slate-50"
          >
            최근 1개월
          </button>
        </div>

        {/* 시작일 */}
        <div className="flex flex-col">
          <label className="text-sm font-medium text-slate-600 mb-1">
            시작일
          </label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        {/* 종료일 */}
        <div className="flex flex-col">
          <label className="text-sm font-medium text-slate-600 mb-1">
            종료일
          </label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        {/* 분석 버튼 */}
        <div className="md:col-span-2 flex items-end">
          <button
            type="button"
            onClick={handleAnalyze}
            disabled={loading || dateInvalid}
            className="w-full rounded-lg bg-indigo-600 text-white px-4 py-2.5 text-sm font-medium hover:bg-indigo-700 disabled:opacity-50"
          >
            {loading ? "분석 중..." : "분석하기"}
          </button>
        </div>
      </div>

      {/* 기간 선정 오류 발생시 */}
      {dateInvalid && (
        <p className="text-xs text-rose-600 mt-3">
          시작일이 종료일보다 늦을 수 없습니다.
        </p>
      )}
    </div>
  );
}