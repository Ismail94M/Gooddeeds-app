import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  Heart,
  Users,
  Star,
  ArrowRight,
  Sparkles,
  TrendingUp,
  Shield,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getStats } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

const fadeInUp = {
  initial: { opacity: 0, y: 30 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6 },
};

const staggerContainer = {
  animate: { transition: { staggerChildren: 0.1 } },
};

function AnimatedCounter({
  value,
  label,
  icon: Icon,
  color,
}: {
  value: number;
  label: string;
  icon: React.ElementType;
  color: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
      className="text-center"
    >
      <div
        className="w-16 h-16 mx-auto rounded-2xl flex items-center justify-center mb-3"
        style={{ backgroundColor: `${color}20` }}
      >
        <Icon className="w-7 h-7" style={{ color }} />
      </div>
      <motion.div
        className="text-3xl md:text-4xl font-bold"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
      >
        {value.toLocaleString()}
      </motion.div>
      <p className="text-sm text-muted-foreground mt-1">{label}</p>
    </motion.div>
  );
}

export default function HomePage() {
  const { isAuthenticated } = useAuth();
  const { data: statsData } = useQuery({
    queryKey: ["stats"],
    queryFn: getStats,
  });

  const stats = statsData?.data || {
    total_deeds: 0,
    total_users: 0,
    total_points: 0,
  };

  const features = [
    {
      icon: Heart,
      title: "Log Good Deeds",
      description:
        "Recognize kindness by logging good deeds for others in your community.",
      color: "#EF4444",
    },
    {
      icon: Star,
      title: "Earn Points",
      description:
        "Givers earn 1 point, receivers earn 2 points. Watch your impact grow!",
      color: "#FBBF24",
    },
    {
      icon: TrendingUp,
      title: "Climb Rankings",
      description:
        "Compete on leaderboards and earn Gold, Silver, and Bronze badges.",
      color: "#8B5CF6",
    },
    {
      icon: Shield,
      title: "Trust & Privacy",
      description:
        "Anonymous IDs and QR codes keep your identity safe and private.",
      color: "#3B82F6",
    },
    {
      icon: Zap,
      title: "Real-time Feed",
      description:
        "Watch kindness spread in real-time through the community feed.",
      color: "#F97316",
    },
    {
      icon: Sparkles,
      title: "Analytics",
      description:
        "Beautiful dashboards showing the impact of collective kindness.",
      color: "#22C55E",
    },
  ];

  return (
    <div className="relative overflow-hidden">
      {/* Hero Section */}
      <section className="relative gradient-warm-bg">
        {/* Floating elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {["💛", "⭐", "🌟", "✨", "🤝", "💫"].map((emoji, i) => (
            <motion.span
              key={i}
              className="absolute text-2xl md:text-4xl opacity-20"
              style={{
                left: `${15 + i * 15}%`,
                top: `${10 + (i % 3) * 25}%`,
              }}
              animate={{
                y: [0, -20, 0],
                rotate: [0, 10, -10, 0],
              }}
              transition={{
                duration: 3 + i * 0.5,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              {emoji}
            </motion.span>
          ))}
        </div>

        <div className="container mx-auto px-4 py-20 md:py-32 relative z-10">
          <motion.div
            className="text-center max-w-4xl mx-auto"
            variants={staggerContainer}
            initial="initial"
            animate="animate"
          >
            <motion.div variants={fadeInUp} className="mb-6">
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/60 backdrop-blur-sm text-sm font-medium text-orange-600 border border-orange-200/50 shadow-sm">
                <Sparkles className="w-4 h-4" />
                Spread kindness, earn rewards
              </span>
            </motion.div>

            <motion.h1
              variants={fadeInUp}
              className="text-4xl md:text-6xl lg:text-7xl font-black tracking-tight mb-6"
            >
              Every Good Deed <span className="gradient-text">Deserves</span>
              <br />
              Recognition 💛
            </motion.h1>

            <motion.p
              variants={fadeInUp}
              className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10"
            >
              Join a community where kindness is celebrated. Log good deeds for
              others, earn points, climb the leaderboard, and make the world a
              better place.
            </motion.p>

            <motion.div
              variants={fadeInUp}
              className="flex flex-wrap justify-center gap-4"
            >
              {isAuthenticated ? (
                <>
                  <Link to="/submit">
                    <Button variant="gradient" size="xl" className="gap-2">
                      <Heart className="w-5 h-5" />
                      Log a Good Deed
                      <ArrowRight className="w-5 h-5" />
                    </Button>
                  </Link>
                  <Link to="/feed">
                    <Button variant="outline" size="xl" className="gap-2">
                      View Feed
                    </Button>
                  </Link>
                </>
              ) : (
                <>
                  <Link to="/get-started">
                    <Button variant="gradient" size="xl" className="gap-2">
                      <Sparkles className="w-5 h-5" />
                      Get Started — It's Free
                      <ArrowRight className="w-5 h-5" />
                    </Button>
                  </Link>
                  <Link to="/feed">
                    <Button variant="outline" size="xl" className="gap-2">
                      Explore Feed
                    </Button>
                  </Link>
                </>
              )}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Live Counters */}
      <section className="py-16 bg-white border-y">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-3 gap-8 max-w-3xl mx-auto">
            <AnimatedCounter
              value={stats.total_deeds}
              label="Good Deeds Logged"
              icon={Heart}
              color="#EF4444"
            />
            <AnimatedCounter
              value={stats.total_users}
              label="Community Members"
              icon={Users}
              color="#3B82F6"
            />
            <AnimatedCounter
              value={stats.total_points}
              label="Points Earned"
              icon={Star}
              color="#FBBF24"
            />
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <motion.div
            className="text-center mb-14"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              How It Works ✨
            </h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              A simple, rewarding system designed to encourage and celebrate
              acts of kindness.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {features.map((feature, idx) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
              >
                <Card className="h-full card-hover border-0 shadow-md hover:shadow-xl">
                  <CardContent className="p-6">
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center mb-4"
                      style={{ backgroundColor: `${feature.color}15` }}
                    >
                      <feature.icon
                        className="w-6 h-6"
                        style={{ color: feature.color }}
                      />
                    </div>
                    <h3 className="text-lg font-semibold mb-2">
                      {feature.title}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {feature.description}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Point System Explanation */}
      <section className="py-20 gradient-warm-bg">
        <div className="container mx-auto px-4">
          <motion.div
            className="max-w-4xl mx-auto text-center"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-10">
              Points System 🏆
            </h2>
            <div className="grid md:grid-cols-2 gap-8">
              <Card className="border-0 shadow-lg">
                <CardContent className="p-8 text-center">
                  <div className="text-5xl mb-4">🎁</div>
                  <h3 className="text-xl font-bold mb-2">Log a Deed</h3>
                  <p className="text-4xl font-black text-orange-500 mb-2">
                    +1 Point
                  </p>
                  <p className="text-muted-foreground text-sm">
                    You earn a point for recognizing someone's good deed
                  </p>
                </CardContent>
              </Card>
              <Card className="border-0 shadow-lg">
                <CardContent className="p-8 text-center">
                  <div className="text-5xl mb-4">🌟</div>
                  <h3 className="text-xl font-bold mb-2">Receive a Deed</h3>
                  <p className="text-4xl font-black text-yellow-500 mb-2">
                    +2 Points
                  </p>
                  <p className="text-muted-foreground text-sm">
                    The person who did the good deed earns even more!
                  </p>
                </CardContent>
              </Card>
            </div>
          </motion.div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20">
        <div className="container mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Ready to Spread Kindness? 💛
            </h2>
            <p className="text-muted-foreground mb-8 max-w-lg mx-auto">
              Join our growing community today. No email needed — just a click
              to get started.
            </p>
            <Link to={isAuthenticated ? "/submit" : "/get-started"}>
              <Button variant="gradient" size="xl" className="gap-2">
                <Sparkles className="w-5 h-5" />
                {isAuthenticated ? "Log a Good Deed" : "Join GoodDeeds"}
                <ArrowRight className="w-5 h-5" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
