import React from "react";
import SearchPage from "./components/SearchPage";
import TrendChart from "./components/TrendChart";

function App() {
  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-8">
      <h1 className="text-2xl md:text-3xl font-extrabold text-indigo-600 mb-6">
        네이버 뉴스 트렌드 대시보드
      </h1>
      <SearchPage />
      <TrendChart />
    </div>
  );
}
export default App;