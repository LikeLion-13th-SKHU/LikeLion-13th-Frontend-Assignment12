import { useMemo, useState } from "react";
import TrendChart from "./TrendChart";

export default function SearchPage() {
  const [form, setForm] = useState({
    startDate: "2024-01-01",
    endDate: "2024-12-31",
    timeUnit: "month",
    category: "50000000",           
    keywordsCSV: "아이폰, 갤럭시",   
  });
  const [run, setRun] = useState(form);

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };
  const onSubmit = (e) => {
    e.preventDefault();
    setRun({ ...form });
  };

  const runKeywordGroups = useMemo(
    () =>
      (run.keywordsCSV || "")
        .split(",")
        .map(s => s.trim())
        .filter(Boolean)
        .map(kw => ({ name: kw, params: [kw] })),
    [run.keywordsCSV]
  );

  return (
    <div className="container">
      <form className="form-wrap" onSubmit={onSubmit}>
        <div className="form-grid">
          <input type="date" name="startDate" className="input" value={form.startDate} onChange={onChange} />
          <input type="date" name="endDate" className="input" value={form.endDate} onChange={onChange} />
          <select name="timeUnit" className="select" value={form.timeUnit} onChange={onChange}>
            <option value="date">일간</option>
            <option value="week">주간</option>
            <option value="month">월간</option>
          </select>
          <input type="text" name="category" className="input" value={form.category} onChange={onChange} placeholder="cat_id (예: 50000000)" />
        </div>

        <input
          type="text"
          name="keywordsCSV"
          className="keywords"
          placeholder="키워드(쉼표로 구분) 예) 아이폰, 갤럭시"
          value={form.keywordsCSV}
          onChange={onChange}
        />

        <div className="form-actions">
          <button type="submit" className="analyze-btn">분석하기</button>
        </div>
      </form>

      <TrendChart
        startDate={run.startDate}
        endDate={run.endDate}
        timeUnit={run.timeUnit}
        category={run.category}
        keywordGroups={runKeywordGroups}
        key={JSON.stringify(run)}
      />
    </div>
  );
}
