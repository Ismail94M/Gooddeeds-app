import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import {
  Heart,
  Clock,
  Filter,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getFeed, getCategories } from "@/lib/api";
import type { DeedFeedItem, Category } from "@/lib/types";

function DeedCard({ deed, index }: { deed: DeedFeedItem; index: number }) {
  const timeAgo = getTimeAgo(new Date(deed.timestamp));

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
    >
      <Card className="card-hover border-0 shadow-sm hover:shadow-lg">
        <CardContent className="p-5">
          <div className="flex items-start gap-4">
            {/* Category Icon */}
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0 text-xl"
              style={{
                backgroundColor: `${deed.category?.color || "#FBBF24"}15`,
              }}
            >
              {deed.category?.emoji || "✨"}
            </div>

            <div className="flex-1 min-w-0">
              {/* Header */}
              <div className="flex items-center gap-2 flex-wrap mb-1">
                <span className="font-semibold text-sm">
                  {deed.giver_display_name}
                </span>
                <span className="text-muted-foreground text-xs">→</span>
                <span className="font-semibold text-sm">
                  {deed.receiver_display_name}
                </span>
              </div>

              {/* ID Badges */}
              <div className="flex items-center gap-2 mb-2">
                <Badge variant="outline" className="text-xs font-mono">
                  {deed.giver_masked_id}
                </Badge>
                <span className="text-xs text-muted-foreground">→</span>
                <Badge variant="outline" className="text-xs font-mono">
                  {deed.receiver_masked_id}
                </Badge>
              </div>

              {/* Description */}
              <p className="text-sm text-foreground/80 mb-3">
                {deed.description}
              </p>

              {/* Footer */}
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  {deed.category && (
                    <Badge
                      className="text-xs"
                      style={{
                        backgroundColor: `${deed.category.color}15`,
                        color: deed.category.color,
                        borderColor: `${deed.category.color}30`,
                      }}
                    >
                      {deed.category.emoji} {deed.category.label}
                    </Badge>
                  )}
                </div>
                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Heart className="w-3 h-3 text-orange-400" />+
                    {deed.giver_points} / +{deed.receiver_points}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {timeAgo}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

function getTimeAgo(date: Date): string {
  const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
  if (seconds < 60) return "just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
  return date.toLocaleDateString();
}

export default function FeedPage() {
  const [page, setPage] = useState(1);
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [sort, setSort] = useState("recent");

  const { data: feedData, isLoading } = useQuery({
    queryKey: ["feed", page, categoryFilter, sort],
    queryFn: () => getFeed({ page, limit: 20, category: categoryFilter, sort }),
  });

  const { data: categoriesData } = useQuery({
    queryKey: ["categories"],
    queryFn: getCategories,
  });

  const deeds: DeedFeedItem[] = feedData?.data?.deeds || [];
  const pagination = feedData?.data?.pagination;
  const categories: Category[] = categoriesData?.data || [];

  return (
    <div className="py-8 md:py-12 px-4">
      <div className="container mx-auto max-w-3xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-3xl md:text-4xl font-bold mb-3">
            Good Deeds Feed 💛
          </h1>
          <p className="text-muted-foreground">
            Watch kindness spread through the community in real-time
          </p>
        </motion.div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2 mb-6">
          <div className="flex items-center gap-1 mr-2">
            <Filter className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm font-medium">Filter:</span>
          </div>

          <Button
            variant={categoryFilter === "all" ? "default" : "outline"}
            size="sm"
            onClick={() => {
              setCategoryFilter("all");
              setPage(1);
            }}
          >
            All
          </Button>

          {categories.map((cat) => (
            <Button
              key={cat.id}
              variant={categoryFilter === cat.id ? "default" : "outline"}
              size="sm"
              onClick={() => {
                setCategoryFilter(cat.id);
                setPage(1);
              }}
              className="gap-1"
            >
              <span>{cat.emoji}</span>
              <span className="hidden sm:inline">{cat.label}</span>
            </Button>
          ))}

          <div className="ml-auto">
            <Button
              variant="outline"
              size="sm"
              className="gap-1"
              onClick={() => setSort(sort === "recent" ? "oldest" : "recent")}
            >
              <ArrowUpDown className="w-3.5 h-3.5" />
              {sort === "recent" ? "Newest" : "Oldest"}
            </Button>
          </div>
        </div>

        {/* Feed */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
            <p className="text-muted-foreground">Loading good deeds...</p>
          </div>
        ) : deeds.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-5xl mb-4">🌱</div>
            <h3 className="text-lg font-semibold mb-2">No deeds yet</h3>
            <p className="text-muted-foreground">
              Be the first to log a good deed!
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            <AnimatePresence>
              {deeds.map((deed, idx) => (
                <DeedCard key={deed.deed_id} deed={deed} index={idx} />
              ))}
            </AnimatePresence>
          </div>
        )}

        {/* Pagination */}
        {pagination && pagination.pages > 1 && (
          <div className="flex items-center justify-center gap-4 mt-8">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              <ChevronLeft className="w-4 h-4 mr-1" />
              Previous
            </Button>
            <span className="text-sm text-muted-foreground">
              Page {page} of {pagination.pages}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= pagination.pages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
              <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
