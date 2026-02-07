import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { getCategoryBreakdown } from "@/lib/api";
import type { CategoryBreakdownData } from "@/lib/types";

export default function CategoriesPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["categoryBreakdown"],
    queryFn: getCategoryBreakdown,
  });

  const categories: CategoryBreakdownData[] = data?.data || [];

  return (
    <div className="py-8 md:py-12 px-4">
      <div className="container mx-auto max-w-5xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-10"
        >
          <h1 className="text-3xl md:text-4xl font-bold mb-3">Categories 📋</h1>
          <p className="text-muted-foreground">
            Explore different types of good deeds in our community
          </p>
        </motion.div>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
            <p className="text-muted-foreground">Loading categories...</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {categories.map((item, idx) => (
              <motion.div
                key={item.category.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: idx * 0.05 }}
              >
                <Card className="card-hover border-0 shadow-md text-center h-full">
                  <CardContent className="p-6 flex flex-col items-center gap-3">
                    <div
                      className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl"
                      style={{ backgroundColor: `${item.category.color}15` }}
                    >
                      {item.category.emoji}
                    </div>
                    <h3 className="font-semibold text-sm">
                      {item.category.label}
                    </h3>
                    <div className="space-y-1">
                      <p
                        className="text-2xl font-bold"
                        style={{ color: item.category.color }}
                      >
                        {item.count}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        deeds logged
                      </p>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {item.total_points} total points
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
