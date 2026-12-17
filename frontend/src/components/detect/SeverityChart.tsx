import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { SEVERITIES, type SeverityCounts } from '../../services/api'
import { SEVERITY_COLORS } from '../../lib/severity'
import { useAppReducedMotion } from '../../store/useMotionStore'

interface SeverityChartProps {
  counts: SeverityCounts
}

/** Bar chart of severity counts using the exact severity colours. */
export default function SeverityChart({ counts }: SeverityChartProps) {
  const reduceMotion = useAppReducedMotion()
  const data = SEVERITIES.map((severity) => ({
    severity,
    count: counts[severity] ?? 0,
  }))

  return (
    <div className="h-[15.5rem] w-full min-w-0">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 22, right: 8, bottom: 4, left: -18 }}>
          <CartesianGrid
            strokeDasharray="3 3"
            vertical={false}
            stroke="rgba(255,255,255,0.07)"
          />
          <XAxis
            dataKey="severity"
            tickLine={false}
            axisLine={{ stroke: 'rgba(255,255,255,0.08)' }}
            tick={{ fill: '#94a3b8', fontSize: 12 }}
            dy={6}
          />
          <YAxis
            allowDecimals={false}
            tickLine={false}
            axisLine={false}
            tick={{ fill: '#64748b', fontSize: 11 }}
            domain={[0, (dataMax: number) => Math.max(4, Math.ceil(dataMax * 1.25))]}
          />
          <Tooltip
            cursor={{ fill: 'rgba(255,255,255,0.04)' }}
            isAnimationActive={!reduceMotion}
            contentStyle={{
              background: 'rgba(17,20,28,0.96)',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '0.75rem',
              boxShadow: '0 18px 40px -18px rgba(0,0,0,0.9)',
              fontSize: '12px',
              padding: '8px 12px',
            }}
            labelStyle={{ color: '#e2e8f0', fontFamily: 'Space Grotesk, sans-serif', marginBottom: 2 }}
            itemStyle={{ color: '#cbd5e1' }}
          />
          <Bar
            dataKey="count"
            name="Potholes"
            radius={[8, 8, 2, 2]}
            maxBarSize={64}
            isAnimationActive={!reduceMotion}
          >
            {data.map((entry) => (
              <Cell
                key={entry.severity}
                fill={SEVERITY_COLORS[entry.severity]}
                stroke={SEVERITY_COLORS[entry.severity]}
                strokeOpacity={0.55}
              />
            ))}
            <LabelList
              dataKey="count"
              position="top"
              fill="#e2e8f0"
              fontSize={12}
              fontWeight={600}
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
