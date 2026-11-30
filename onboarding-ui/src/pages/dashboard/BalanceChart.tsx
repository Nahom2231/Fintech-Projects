import React from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";

interface Props {
  data: {
    category: string;
    amount: number;
  }[];
}

export const BalanceChart: React.FC<Props> = ({ data }) => {
  return (
    <div className="w-full h-full flex flex-col justify-center">
      <ResponsiveContainer width="100%" height={165}>
        <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="deepseekGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#00d2ff" stopOpacity={0.4} />
              <stop offset="60%" stopColor="#1d75f2" stopOpacity={0.15} />
              <stop offset="98%" stopColor="#1d75f2" stopOpacity={0.0} />
            </linearGradient>
          </defs>
          <XAxis
            dataKey="category"
            stroke="#94a3b8"
            fontSize={11}
            tickLine={false}
            axisLine={{ stroke: "#e2e8f0" }}
          />
          <YAxis
            stroke="#94a3b8"
            fontSize={10}
            tickLine={false}
            axisLine={false}
            tickFormatter={(val) => `${val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val}`}
          />
          <Tooltip
            content={({ active, payload, label }) => {
              if (active && payload && payload.length) {
                return (
                  <div className="bg-[#0b0f19] text-white p-2.5 rounded-xl text-xs shadow-xl border border-blue-500/30">
                    <p className="font-semibold text-slate-300">{label}</p>
                    <p className="font-mono font-black text-[#00d2ff] text-sm">
                      {Number(payload[0].value).toLocaleString(undefined, { minimumFractionDigits: 2 })} ETB
                    </p>
                  </div>
                );
              }
              return null;
            }}
          />
          <Area
            type="monotone"
            dataKey="amount"
            stroke="#00d2ff"
            strokeWidth={3}
            fillOpacity={1}
            fill="url(#deepseekGradient)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export default BalanceChart;
