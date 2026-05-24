import React, { useEffect, useState } from "react";

import {
  Shield,
  AlertTriangle,
  ShieldAlert,
  CheckCircle,
  Activity,
  Zap,
  Clock,
} from "lucide-react";

import { getAnalytics, getPosts, seedDatabase } from "../utils/api";
import StatCard from "../components/StatCard";

import {
  RadialBarChart,
  RadialBar,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  Tooltip,
} from "recharts";

const COLORS = {
  spam: "#FBD524",
  toxic: "#F87171",
  safe: "#4ADE80",
  pending: "#94A3B8",
};

export default function Dashboard({ setActivePage }) {
  const [analytics, setAnalytics] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    setLoading(true);

    try {
      const [a, p] = await Promise.all([getAnalytics(), getPosts()]);

      setAnalytics(a);
      setPosts(p);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleSeed = async () => {
    setSeeding(true);

    try {
      await seedDatabase();
      await load();
    } finally {
      setSeeding(false);
    }
  };

  const pieData = analytics
    ? [
        {
          name: "Spam",
          value: analytics.spam,
          color: COLORS.spam,
        },
        {
          name: "Toxic",
          value: analytics.toxic,
          color: COLORS.toxic,
        },
        {
          name: "Safe",
          value: analytics.safe,
          color: COLORS.safe,
        },
        {
          name: "Pending",
          value: analytics.pending,
          color: COLORS.pending,
        },
      ]
    : [];

  const recentActivity = posts.slice(0, 5);

  const radialData = [
    {
      name: "Spam Rate",
      value: analytics?.spamRate || 0,
      fill: COLORS.spam,
    },
    {
      name: "Toxic Rate",
      value: analytics?.toxicRate || 0,
      fill: COLORS.toxic,
    },
    {
      name: "Safe Rate",
      value: analytics
        ? ((analytics.safe / analytics.total) * 100).toFixed(1)
        : 0,
      fill: COLORS.safe,
    },
  ];

  return (
    <div className="p-6 space-y-6">
      {/* HEADER */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">Dashboard</h1>

          <p className="text-gray-400 mt-1">Real-time moderation overview</p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={handleSeed}
            disabled={seeding}
            className="bg-gray-800 hover:bg-gray-700 px-4 py-2 rounded-lg text-sm"
          >
            {seeding ? "Seeding..." : "Seed Demo Data"}
          </button>

          <button
            onClick={load}
            className="bg-orange-500 hover:bg-orange-600 px-4 py-2 rounded-lg text-sm text-white"
          >
            Refresh
          </button>
        </div>
      </div>

      {/* STATS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Posts" value={analytics?.total} icon={Shield} />

        <StatCard
          label="Spam Detected"
          value={analytics?.spam}
          icon={ShieldAlert}
        />

        <StatCard
          label="Toxic Posts"
          value={analytics?.toxic}
          icon={AlertTriangle}
        />

        <StatCard
          label="Safe Posts"
          value={analytics?.safe}
          icon={CheckCircle}
        />
      </div>

      {/* CHARTS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* PIE CHART */}
        <div className="bg-[#161B22] p-5 rounded-xl">
          <h2 className="text-lg font-semibold mb-4">Content Distribution</h2>

          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={pieData}
                dataKey="value"
                innerRadius={50}
                outerRadius={90}
              >
                {pieData.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Pie>

              <Tooltip />

              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* RADIAL */}
        <div className="bg-[#161B22] p-5 rounded-xl">
          <h2 className="text-lg font-semibold mb-4">Detection Rates</h2>

          <ResponsiveContainer width="100%" height={250}>
            <RadialBarChart
              innerRadius="20%"
              outerRadius="90%"
              data={radialData}
              startAngle={180}
              endAngle={0}
            >
              <RadialBar minAngle={15} background clockWise dataKey="value" />
            </RadialBarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* RECENT POSTS */}
      <div className="bg-[#161B22] rounded-xl p-5">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <Clock size={18} />
            Recent Posts
          </h2>

          <button
            onClick={() => setActivePage("moderation")}
            className="text-orange-400 text-sm"
          >
            View all →
          </button>
        </div>

        <div className="space-y-3">
          {recentActivity.map((post) => (
            <div
              key={post._id}
              className="bg-[#0D1117] border border-gray-800 rounded-lg p-4"
            >
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="font-semibold text-white">{post.title}</h3>

                  <p className="text-gray-400 text-sm mt-1">
                    {post.author} • {post.subreddit}
                  </p>
                </div>

                <span className="text-xs px-3 py-1 rounded-full bg-orange-500 text-white">
                  {post.status}
                </span>
              </div>

              <div className="flex gap-4 mt-3 text-sm text-gray-400">
                <span>Toxicity: {post.toxicity}</span>

                <span>Spam: {post.spamScore}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
