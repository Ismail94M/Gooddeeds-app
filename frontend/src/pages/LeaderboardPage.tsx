import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Trophy, Medal, Crown, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { getLeaderboard } from "@/lib/api";
import type { LeaderboardEntry } from "@/lib/types";

function getRankDecoration(rank: number) {
  switch (rank) {
    case 1:
      return {
        emoji: "👑",
        bg: "bg-gradient-to-r from-yellow-100 to-amber-100",
        border: "border-yellow-300",
        text: "text-yellow-700",
      };
    case 2:
      return {
        emoji: "🥈",
        bg: "bg-gradient-to-r from-gray-100 to-slate-100",
        border: "border-gray-300",
        text: "text-gray-600",
      };
    case 3:
      return {
        emoji: "🥉",
        bg: "bg-gradient-to-r from-orange-100 to-amber-100",
        border: "border-orange-300",
        text: "text-orange-700",
      };
    default:
      return {
        emoji: "",
        bg: "bg-white",
        border: "border-transparent",
        text: "text-foreground",
      };
  }
}

function LeaderboardRow({
  entry,
  index,
}: {
  entry: LeaderboardEntry;
  index: number;
}) {
  const decoration = getRankDecoration(entry.rank);

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.05 }}
    >
      <div
        className={`flex items-center gap-4 p-4 rounded-xl border-2 ${decoration.bg} ${decoration.border} transition-all duration-200 hover:shadow-md`}
      >
        {/* Rank */}
        <div className="w-12 h-12 rounded-full flex items-center justify-center shrink-0">
          {entry.rank <= 3 ? (
            <span className="text-2xl">{decoration.emoji}</span>
          ) : (
            <span className="text-lg font-bold text-muted-foreground">
              #{entry.rank}
            </span>
          )}
        </div>

        {/* User Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-semibold truncate">{entry.display_name}</span>
            {entry.badge && (
              <Badge
                className="text-xs shrink-0"
                style={{
                  backgroundColor: `${entry.badge.color}20`,
                  color: entry.badge.color,
                  borderColor: `${entry.badge.color}40`,
                }}
              >
                {entry.badge.emoji} {entry.badge.label}
              </Badge>
            )}
          </div>
          <span className="text-xs text-muted-foreground font-mono">
            {entry.masked_id}
          </span>
        </div>

        {/* Points */}
        <div className="text-right shrink-0">
          <div className={`text-xl font-bold ${decoration.text}`}>
            {entry.total_points.toLocaleString()}
          </div>
          <span className="text-xs text-muted-foreground">points</span>
        </div>
      </div>
    </motion.div>
  );
}

export default function LeaderboardPage() {
  const [period, setPeriod] = useState("all");

  const { data, isLoading } = useQuery({
    queryKey: ["leaderboard", period],
    queryFn: () => getLeaderboard({ period, limit: 50 }),
  });

  const leaderboard: LeaderboardEntry[] = data?.data?.leaderboard || [];

  return (
    <div className="py-8 md:py-12 px-4">
      <div className="container mx-auto max-w-3xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-3xl md:text-4xl font-bold mb-3">
            Leaderboard 🏆
          </h1>
          <p className="text-muted-foreground">
            The kindest souls in our community, ranked by total points
          </p>
        </motion.div>

        <Tabs value={period} onValueChange={setPeriod} className="mb-6">
          <TabsList className="grid w-full max-w-xs mx-auto grid-cols-2">
            <TabsTrigger value="all">🌟 All Time</TabsTrigger>
            <TabsTrigger value="weekly">📅 This Week</TabsTrigger>
          </TabsList>
        </Tabs>

        {/* Top 3 Podium */}
        {!isLoading && leaderboard.length >= 3 && (
          <div className="grid grid-cols-3 gap-3 mb-8">
            {/* Second Place */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="pt-6"
            >
              <Card className="text-center border-0 shadow-md bg-gradient-to-b from-gray-50 to-white">
                <CardContent className="p-4">
                  <div className="text-3xl mb-1">🥈</div>
                  <p className="font-bold text-sm truncate">
                    {leaderboard[1].display_name}
                  </p>
                  <p className="text-xl font-black text-gray-500">
                    {leaderboard[1].total_points}
                  </p>
                  <p className="text-xs text-muted-foreground">points</p>
                </CardContent>
              </Card>
            </motion.div>

            {/* First Place */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <Card className="text-center border-2 border-yellow-300 shadow-lg bg-gradient-to-b from-yellow-50 to-white">
                <CardContent className="p-4">
                  <div className="text-4xl mb-1">👑</div>
                  <p className="font-bold text-sm truncate">
                    {leaderboard[0].display_name}
                  </p>
                  <p className="text-2xl font-black text-yellow-600">
                    {leaderboard[0].total_points}
                  </p>
                  <p className="text-xs text-muted-foreground">points</p>
                </CardContent>
              </Card>
            </motion.div>

            {/* Third Place */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="pt-8"
            >
              <Card className="text-center border-0 shadow-md bg-gradient-to-b from-orange-50 to-white">
                <CardContent className="p-4">
                  <div className="text-3xl mb-1">🥉</div>
                  <p className="font-bold text-sm truncate">
                    {leaderboard[2].display_name}
                  </p>
                  <p className="text-xl font-black text-orange-600">
                    {leaderboard[2].total_points}
                  </p>
                  <p className="text-xs text-muted-foreground">points</p>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        )}

        {/* Full List */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
            <p className="text-muted-foreground">Loading leaderboard...</p>
          </div>
        ) : leaderboard.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-5xl mb-4">🏆</div>
            <h3 className="text-lg font-semibold mb-2">No rankings yet</h3>
            <p className="text-muted-foreground">
              Start logging good deeds to appear here!
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {leaderboard.map((entry, idx) => (
              <LeaderboardRow
                key={entry.user_id || idx}
                entry={entry}
                index={idx}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
