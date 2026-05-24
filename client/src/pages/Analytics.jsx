import React, { useEffect, useState } from 'react'
import { getAnalytics, getPosts } from '../utils/api'
import { BarChart3, TrendingUp, Shield, Activity } from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  AreaChart, Area, LineChart, Line, RadarChart, PolarGrid,
  PolarAngleAxis, Radar, PieChart, Pie, Cell, Legend
} from 'recharts'

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div className="bg-reddit-card border border-reddit-border rounded-xl px-3 py-2 text-xs font-mono shadow-xl">
        {label && <div className="text-reddit-subtle mb-1">{label}</div>}
        {payload.map((p, i) => (
          <div key={i} style={{ color: p.color || p.fill }} className="font-semibold">
            {p.name}: {p.value}
          </div>
        ))}
      </div>
    )
  }
  return null
}

export default function Analytics() {
  const [analytics, setAnalytics] = useState(null)
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([getAnalytics(), getPosts()])
      .then(([a, p]) => { setAnalytics(a); setPosts(p) })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  // Build subreddit breakdown
  const subredditMap = {}
  posts.forEach(p => {
    const sr = p.subreddit || 'r/general'
    if (!subredditMap[sr]) subredditMap[sr] = { name: sr, spam: 0, toxic: 0, safe: 0, pending: 0, total: 0 }
    subredditMap[sr][p.status || 'pending']++
    subredditMap[sr].total++
  })
  const subredditData = Object.values(subredditMap).sort((a, b) => b.total - a.total).slice(0, 8)

  // Build author breakdown
  const authorMap = {}
  posts.forEach(p => {
    const a = p.author || 'unknown'
    if (!authorMap[a]) authorMap[a] = { name: a, count: 0, avgToxicity: 0, avgSpam: 0 }
    authorMap[a].count++
    authorMap[a].avgToxicity += p.toxicity || 0
    authorMap[a].avgSpam += p.spamScore || 0
  })
  const authorData = Object.values(authorMap)
    .map(a => ({ ...a, avgToxicity: Math.round(a.avgToxicity / a.count), avgSpam: Math.round(a.avgSpam / a.count) }))
    .sort((a, b) => b.avgToxicity - a.avgToxicity)
    .slice(0, 8)

  const scoreDistribution = [
    { range: '0-20', spam: 0, toxic: 0 },
    { range: '21-40', spam: 0, toxic: 0 },
    { range: '41-60', spam: 0, toxic: 0 },
    { range: '61-80', spam: 0, toxic: 0 },
    { range: '81-100', spam: 0, toxic: 0 },
  ]
  posts.forEach(p => {
    const bucketS = Math.min(Math.floor((p.spamScore || 0) / 20), 4)
    const bucketT = Math.min(Math.floor((p.toxicity || 0) / 20), 4)
    scoreDistribution[bucketS].spam++
    scoreDistribution[bucketT].toxic++
  })

  const radarData = [
    { metric: 'Spam Rate', value: parseFloat(analytics?.spamRate || 0) },
    { metric: 'Toxic Rate', value: parseFloat(analytics?.toxicRate || 0) },
    { metric: 'Safe Rate', value: analytics ? parseFloat(((analytics.safe / analytics.total) * 100 || 0).toFixed(1)) : 0 },
    { metric: 'Coverage', value: analytics ? parseFloat(((1 - analytics.pending / analytics.total) * 100 || 0).toFixed(1)) : 0 },
    { metric: 'Automation', value: 78 },
  ]

  const pieData = analytics ? [
    { name: 'Spam', value: analytics.spam, color: '#FBD524' },
    { name: 'Toxic', value: analytics.toxic, color: '#F87171' },
    { name: 'Safe', value: analytics.safe, color: '#4ADE80' },
    { name: 'Pending', value: analytics.pending, color: '#94A3B8' },
  ] : []

  if (loading) {
    return (
      <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
        {Array(6).fill(0).map((_, i) => (
          <div key={i} className="bg-reddit-card border border-reddit-border rounded-xl p-5">
            <div className="shimmer-line h-4 w-32 mb-4" />
            <div className="shimmer-line h-48 w-full rounded-lg" />
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="p-6 space-y-5 animate-fade-up">
      {/* Header */}
      <div>
        <h1 className="font-display font-bold text-2xl text-reddit-text">Analytics</h1>
        <p className="text-sm text-reddit-subtle mt-0.5">Deep insights into moderation performance</p>
      </div>

      {/* KPI strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: 'Total Analyzed', value: analytics?.total || 0, icon: '📊', color: 'text-reddit-orange' },
          { label: 'Spam Rate', value: `${analytics?.spamRate || 0}%`, icon: '🚫', color: 'text-yellow-400' },
          { label: 'Toxic Rate', value: `${analytics?.toxicRate || 0}%`, icon: '☢️', color: 'text-red-400' },
          { label: 'Safe Rate', value: analytics ? `${((analytics.safe / analytics.total) * 100 || 0).toFixed(1)}%` : '0%', icon: '✅', color: 'text-green-400' },
        ].map((kpi, i) => (
          <div key={i} className="bg-reddit-card border border-reddit-border rounded-xl p-4 flex items-center gap-3">
            <div className="text-2xl">{kpi.icon}</div>
            <div>
              <div className={`font-display font-bold text-xl ${kpi.color}`}>{kpi.value}</div>
              <div className="text-xs text-reddit-subtle">{kpi.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Score distribution */}
        <div className="bg-reddit-card border border-reddit-border rounded-xl p-5">
          <div className="font-display font-semibold text-sm text-reddit-text mb-4">Score Distribution</div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={scoreDistribution} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E1E26" />
              <XAxis dataKey="range" tick={{ fontSize: 11, fill: '#8888A0', fontFamily: 'JetBrains Mono' }} />
              <YAxis tick={{ fontSize: 11, fill: '#8888A0', fontFamily: 'JetBrains Mono' }} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="spam" name="Spam" fill="#FBD524" opacity={0.8} radius={[4, 4, 0, 0]} />
              <Bar dataKey="toxic" name="Toxic" fill="#F87171" opacity={0.8} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Subreddit breakdown */}
        <div className="bg-reddit-card border border-reddit-border rounded-xl p-5">
          <div className="font-display font-semibold text-sm text-reddit-text mb-4">By Subreddit</div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={subredditData} layout="vertical" barGap={2}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E1E26" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 11, fill: '#8888A0', fontFamily: 'JetBrains Mono' }} />
              <YAxis dataKey="name" type="category" tick={{ fontSize: 10, fill: '#8888A0', fontFamily: 'DM Sans' }} width={70} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="spam" name="Spam" stackId="a" fill="#FBD524" opacity={0.85} />
              <Bar dataKey="toxic" name="Toxic" stackId="a" fill="#F87171" opacity={0.85} />
              <Bar dataKey="safe" name="Safe" stackId="a" fill="#4ADE80" opacity={0.85} radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Radar */}
        <div className="bg-reddit-card border border-reddit-border rounded-xl p-5">
          <div className="font-display font-semibold text-sm text-reddit-text mb-4">Moderation Performance</div>
          <ResponsiveContainer width="100%" height={240}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="#1E1E26" />
              <PolarAngleAxis dataKey="metric" tick={{ fontSize: 11, fill: '#8888A0', fontFamily: 'DM Sans' }} />
              <Radar name="Score" dataKey="value" stroke="#FF4500" fill="#FF4500" fillOpacity={0.15} strokeWidth={2} />
              <Tooltip content={<CustomTooltip />} />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* Author risk table */}
        <div className="bg-reddit-card border border-reddit-border rounded-xl p-5">
          <div className="font-display font-semibold text-sm text-reddit-text mb-4">Top Risk Authors</div>
          <div className="space-y-2">
            {authorData.length === 0 ? (
              <div className="text-reddit-subtle text-sm text-center py-8">No author data yet</div>
            ) : (
              authorData.map((a, i) => (
                <div key={a.name} className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-reddit-muted/30 transition-colors">
                  <div className="text-xs font-mono text-reddit-subtle w-5 text-right">{i + 1}</div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm text-reddit-text truncate">{a.name}</div>
                    <div className="text-xs text-reddit-subtle">{a.count} posts</div>
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0 text-xs font-mono">
                    <div className="text-center">
                      <div className={`font-semibold ${a.avgToxicity > 60 ? 'text-red-400' : 'text-reddit-subtle'}`}>{a.avgToxicity}</div>
                      <div className="text-reddit-subtle/60">tox</div>
                    </div>
                    <div className="text-center">
                      <div className={`font-semibold ${a.avgSpam > 60 ? 'text-yellow-400' : 'text-reddit-subtle'}`}>{a.avgSpam}</div>
                      <div className="text-reddit-subtle/60">spam</div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Status pie full width */}
      <div className="bg-reddit-card border border-reddit-border rounded-xl p-5">
        <div className="font-display font-semibold text-sm text-reddit-text mb-4">Overall Status Breakdown</div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-center">
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={3} dataKey="value">
                {pieData.map((e, i) => <Cell key={i} fill={e.color} opacity={0.85} />)}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          <div className="grid grid-cols-2 gap-3">
            {pieData.map(d => (
              <div key={d.name} className="bg-reddit-muted/40 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-3 h-3 rounded-full" style={{ background: d.color }} />
                  <span className="text-xs text-reddit-subtle">{d.name}</span>
                </div>
                <div className="font-display font-bold text-2xl text-reddit-text">{d.value}</div>
                <div className="text-xs text-reddit-subtle mt-0.5">
                  {analytics?.total ? `${((d.value / analytics.total) * 100).toFixed(1)}%` : '0%'}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
