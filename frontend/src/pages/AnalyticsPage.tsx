import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Loader2, TrendingUp, Users, Heart, BarChart3 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  getStats,
  getDeedsOverTime,
  getCategoryBreakdown,
  getTopContributors,
  getPointsDistribution,
} from "@/lib/api";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

const COLORS = [
  "#FBBF24",
  "#F97316",
  "#EC4899",
  "#8B5CF6",
  "#3B82F6",
  "#22C55E",
  "#06B6D4",
  "#EF4444",
  "#14B8A6",
  "#A855F7",
];

function StatCard({
  title,
  value,
  icon: Icon,
  color,
  description,
}: {
  title: string;
  value: number | string;
  icon: React.ElementType;
  color: string;
  description: string;
}) {
  return (
    <Card className="border-0 shadow-md">
      <CardContent className="p-6">
        <div className="flex items-center gap-4">
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
            style={{ backgroundColor: `${color}15` }}
          >
            <Icon className="w-6 h-6" style={{ color }} />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">{title}</p>
            <p className="text-2xl font-bold">
              {typeof value === "number" ? value.toLocaleString() : value}
            </p>
            <p className="text-xs text-muted-foreground">{description}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function AnalyticsPage() {
  const { data: statsData, isLoading: statsLoading } = useQuery({
    queryKey: ["stats"],
    queryFn: getStats,
  });

  const { data: timeData, isLoading: timeLoading } = useQuery({
    queryKey: ["deedsOverTime"],
    queryFn: () => getDeedsOverTime(30),
  });

  const { data: catData, isLoading: catLoading } = useQuery({
    queryKey: ["categoryBreakdown"],
    queryFn: getCategoryBreakdown,
  });

  const { data: topData, isLoading: topLoading } = useQuery({
    queryKey: ["topContributors"],
    queryFn: () => getTopContributors(10),
  });

  const { data: distData, isLoading: distLoading } = useQuery({
    queryKey: ["pointsDistribution"],
    queryFn: getPointsDistribution,
  });

  const stats = statsData?.data || {
    total_deeds: 0,
    total_users: 0,
    total_points: 0,
  };
  const deedsOverTime = timeData?.data || [];
  const categoryBreakdown = catData?.data || [];
  const topContributors = topData?.data || [];
  const pointsDist = distData?.data || [];

  const isLoading =
    statsLoading || timeLoading || catLoading || topLoading || distLoading;

  const pieData = categoryBreakdown
    .filter((c: any) => c.count > 0)
    .map((c: any) => ({
      name: c.category.label,
      value: c.count,
      color: c.category.color,
    }));

  return (
    <div className="py-8 md:py-12 px-4">
      <div className="container mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-10"
        >
          <h1 className="text-3xl md:text-4xl font-bold mb-3">
            Analytics Dashboard 📊
          </h1>
          <p className="text-muted-foreground">
            Insights into the collective impact of community kindness
          </p>
        </motion.div>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
            <p className="text-muted-foreground">Loading analytics...</p>
          </div>
        ) : (
          <>
            {/* Stat Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0 }}
              >
                <StatCard
                  title="Total Good Deeds"
                  value={stats.total_deeds}
                  icon={Heart}
                  color="#EF4444"
                  description="deeds logged by the community"
                />
              </motion.div>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                <StatCard
                  title="Community Members"
                  value={stats.total_users}
                  icon={Users}
                  color="#3B82F6"
                  description="kind souls joined"
                />
              </motion.div>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <StatCard
                  title="Total Points"
                  value={stats.total_points}
                  icon={TrendingUp}
                  color="#FBBF24"
                  description="points earned collectively"
                />
              </motion.div>
            </div>

            {/* Charts Row 1 */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              {/* Deeds Over Time */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <Card className="border-0 shadow-md">
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <TrendingUp className="w-5 h-5 text-primary" />
                      Good Deeds Over Time
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <AreaChart data={deedsOverTime}>
                        <defs>
                          <linearGradient
                            id="colorDeeds"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                          >
                            <stop
                              offset="5%"
                              stopColor="#FBBF24"
                              stopOpacity={0.3}
                            />
                            <stop
                              offset="95%"
                              stopColor="#FBBF24"
                              stopOpacity={0}
                            />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                        <XAxis
                          dataKey="date"
                          tick={{ fontSize: 11 }}
                          tickFormatter={(val) =>
                            new Date(val).toLocaleDateString("en", {
                              month: "short",
                              day: "numeric",
                            })
                          }
                        />
                        <YAxis tick={{ fontSize: 11 }} />
                        <Tooltip
                          contentStyle={{
                            borderRadius: "12px",
                            border: "none",
                            boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
                          }}
                          labelFormatter={(val) =>
                            new Date(val).toLocaleDateString("en", {
                              weekday: "long",
                              month: "long",
                              day: "numeric",
                            })
                          }
                        />
                        <Area
                          type="monotone"
                          dataKey="deeds"
                          stroke="#FBBF24"
                          strokeWidth={2}
                          fill="url(#colorDeeds)"
                          name="Good Deeds"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Category Breakdown - Pie */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                <Card className="border-0 shadow-md">
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <BarChart3 className="w-5 h-5 text-purple-500" />
                      Category Breakdown
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={pieData}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={100}
                          paddingAngle={3}
                          dataKey="value"
                        >
                          {pieData.map((entry: any, index: number) => (
                            <Cell
                              key={`cell-${index}`}
                              fill={
                                entry.color || COLORS[index % COLORS.length]
                              }
                            />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{
                            borderRadius: "12px",
                            border: "none",
                            boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
                          }}
                        />
                        <Legend
                          formatter={(value) => (
                            <span className="text-xs">{value}</span>
                          )}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </motion.div>
            </div>

            {/* Charts Row 2 */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              {/* Points Distribution */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
              >
                <Card className="border-0 shadow-md">
                  <CardHeader>
                    <CardTitle className="text-lg">
                      Points Distribution
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={pointsDist}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                        <XAxis dataKey="range" tick={{ fontSize: 11 }} />
                        <YAxis tick={{ fontSize: 11 }} />
                        <Tooltip
                          contentStyle={{
                            borderRadius: "12px",
                            border: "none",
                            boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
                          }}
                        />
                        <Bar dataKey="count" name="Users" radius={[6, 6, 0, 0]}>
                          {pointsDist.map((_: any, index: number) => (
                            <Cell
                              key={`cell-${index}`}
                              fill={COLORS[index % COLORS.length]}
                            />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Top Contributors */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
              >
                <Card className="border-0 shadow-md">
                  <CardHeader>
                    <CardTitle className="text-lg">
                      Top Contributors 🌟
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {topContributors.map((user: any, idx: number) => (
                        <div key={idx} className="flex items-center gap-3">
                          <span className="w-8 text-center font-bold text-muted-foreground">
                            {idx === 0
                              ? "🥇"
                              : idx === 1
                                ? "🥈"
                                : idx === 2
                                  ? "🥉"
                                  : `#${idx + 1}`}
                          </span>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate">
                              {user.display_name}
                            </p>
                            <p className="text-xs text-muted-foreground font-mono">
                              {user.masked_id}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-sm">
                              {user.total_points} pts
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {user.deeds_given}↑ {user.deeds_received}↓
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
