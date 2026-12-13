import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
} from "recharts";
import { useEffect, useState } from "react";
export function Chart({
  data,
  dataKey = "value",
  bar = false,
  label,
}: {
  data: Record<string, string | number | null>[];
  dataKey?: string;
  bar?: boolean;
  label: string;
}) {
  const [animate, setAnimate] = useState(false);
  useEffect(() => {
    setAnimate(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);
  const axis = (
    <>
      <CartesianGrid
        strokeDasharray="3 5"
        vertical={false}
        stroke="#65675b33"
      />
      <XAxis
        dataKey="label"
        tick={{ fontSize: 11, fill: "#65675B" }}
        axisLine={false}
        tickLine={false}
        minTickGap={20}
      />
      <YAxis
        width={35}
        tick={{ fontSize: 11, fill: "#65675B" }}
        axisLine={false}
        tickLine={false}
      />
      <Tooltip
        contentStyle={{
          background: "#F3F0E8",
          border: "1px solid #65675B",
          borderRadius: 0,
        }}
      />
    </>
  );
  return (
    <figure className="chart">
      <figcaption className="sr-only">{label}</figcaption>
      <div role="img" aria-label={label} style={{ width: "100%", height: 210 }}>
        <ResponsiveContainer>
          {bar ? (
            <BarChart data={data}>
              {axis}
              <Bar
                dataKey={dataKey}
                fill="#B9B5EF"
                radius={[4, 4, 0, 0]}
                isAnimationActive={animate}
              />
            </BarChart>
          ) : (
            <AreaChart data={data}>
              {axis}
              <Area
                type="monotone"
                dataKey={dataKey}
                stroke="#655da3"
                strokeWidth={2}
                fill="#B9B5EF"
                fillOpacity={0.3}
                connectNulls={false}
                isAnimationActive={animate}
              />
            </AreaChart>
          )}
        </ResponsiveContainer>
      </div>
      <details className="chart-data">
        <summary>View chart data</summary>
        <table>
          <thead>
            <tr>
              <th>Period</th>
              <th>Value</th>
            </tr>
          </thead>
          <tbody>
            {data.map((d, i) => (
              <tr key={i}>
                <td>{d.label}</td>
                <td>{d[dataKey] ?? "Unavailable"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}
