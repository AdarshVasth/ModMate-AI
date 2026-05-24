import React, { useState } from "react";
import {
  LayoutDashboard,
  Shield,
  AlertTriangle,
  ShieldAlert,
  CheckCircle,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  Zap,
  HelpCircle,
  Database,
} from "lucide-react";

const navItems = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "moderation", label: "Queue", icon: Shield },
  { id: "analytics", label: "Analytics", icon: BarChart3 },
];

const filterItems = [
  { id: "all", label: "All Posts", icon: Shield, color: "text-gray-400" },
  {
    id: "pending",
    label: "Pending",
    icon: AlertTriangle,
    color: "text-yellow-400",
  },
  { id: "spam", label: "Spam", icon: ShieldAlert, color: "text-orange-400" },
  { id: "toxic", label: "Toxic", icon: AlertTriangle, color: "text-red-400" },
  { id: "safe", label: "Safe", icon: CheckCircle, color: "text-green-400" },
];

export default function Sidebar({
  activePage,
  setActivePage,
  activeFilter,
  setActiveFilter,
  stats,
}) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className={`
        relative flex flex-col h-screen sticky top-0
        bg-[#111827] border-r border-gray-800
        transition-all duration-300
        ${collapsed ? "w-16" : "w-64"}
      `}
    >
      {/* Logo */}
      <div
        className={`flex items-center gap-3 p-4 border-b border-gray-800 ${
          collapsed ? "justify-center" : ""
        }`}
      >
        <div className="w-8 h-8 rounded-lg bg-orange-500 flex items-center justify-center">
          <Zap size={16} className="text-white" />
        </div>

        {!collapsed && (
          <div>
            <h1 className="text-white font-bold text-lg">ModMate AI</h1>
            <p className="text-gray-400 text-xs">AI Moderation System</p>
          </div>
        )}
      </div>

      {/* Toggle */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3 top-5 bg-gray-800 border border-gray-700 rounded-full p-1 text-white"
      >
        {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
      </button>

      {/* Navigation */}
      <div className="flex-1 p-3 space-y-2">
        {navItems.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActivePage(id)}
            className={`
              w-full flex items-center gap-3 px-3 py-3 rounded-lg
              transition-all duration-200
              ${
                activePage === id
                  ? "bg-orange-500 text-white"
                  : "text-gray-400 hover:bg-gray-800 hover:text-white"
              }
              ${collapsed ? "justify-center" : ""}
            `}
          >
            <Icon size={18} />

            {!collapsed && <span>{label}</span>}
          </button>
        ))}

        {/* Filters */}
        {activePage === "moderation" && (
          <div className="pt-6">
            {!collapsed && (
              <p className="text-gray-500 text-xs uppercase mb-2 px-2">
                Filters
              </p>
            )}

            {filterItems.map(({ id, label, icon: Icon, color }) => {
              const count = id === "all" ? stats?.total : stats?.[id];

              return (
                <button
                  key={id}
                  onClick={() => setActiveFilter(id)}
                  className={`
                    w-full flex items-center gap-3 px-3 py-2 rounded-lg
                    mb-1 transition-all duration-200
                    ${
                      activeFilter === id
                        ? "bg-gray-800 text-white"
                        : "text-gray-400 hover:bg-gray-800 hover:text-white"
                    }
                    ${collapsed ? "justify-center" : ""}
                  `}
                >
                  <Icon size={16} className={color} />

                  {!collapsed && (
                    <>
                      <span className="flex-1 text-left">{label}</span>

                      {count !== undefined && (
                        <span className="text-xs bg-gray-700 px-2 py-0.5 rounded">
                          {count}
                        </span>
                      )}
                    </>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Bottom Buttons */}
      <div className="p-3 border-t border-gray-800 space-y-2">
        <button
          className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-gray-400 hover:bg-gray-800 hover:text-white ${
            collapsed ? "justify-center" : ""
          }`}
        >
          <Database size={16} />

          {!collapsed && <span>Seed Database</span>}
        </button>

        <button
          className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-gray-400 hover:bg-gray-800 hover:text-white ${
            collapsed ? "justify-center" : ""
          }`}
        >
          <HelpCircle size={16} />

          {!collapsed && <span>Help</span>}
        </button>
      </div>
    </aside>
  );
}
