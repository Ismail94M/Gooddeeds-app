import { useAuth } from "@/context/AuthContext";
import { useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { motion } from "framer-motion";
import {
  User,
  QrCode,
  Star,
  ArrowUpCircle,
  ArrowDownCircle,
  Copy,
  CheckCircle,
  LogOut,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

export default function ProfilePage() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) navigate("/get-started");
  }, [isAuthenticated, navigate]);

  if (!user) return null;

  const copyId = () => {
    navigator.clipboard.writeText(user.user_id);
    setCopied(true);
    toast({
      title: "Copied!",
      description: "Your user ID has been copied to clipboard.",
    });
    setTimeout(() => setCopied(false), 2000);
  };

  const badgeLabels: Record<
    string,
    { emoji: string; label: string; color: string }
  > = {
    gold: { emoji: "🥇", label: "Gold", color: "#FFD700" },
    silver: { emoji: "🥈", label: "Silver", color: "#C0C0C0" },
    bronze: { emoji: "🥉", label: "Bronze", color: "#CD7F32" },
  };

  return (
    <div className="py-8 md:py-12 px-4">
      <div className="container mx-auto max-w-2xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {/* Profile Card */}
          <Card className="border-0 shadow-xl overflow-hidden mb-6">
            <div className="gradient-warm p-8 text-center text-white">
              <div className="w-20 h-20 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center mx-auto mb-4">
                <User className="w-10 h-10 text-white" />
              </div>
              <h1 className="text-2xl font-bold mb-1">{user.display_name}</h1>
              <div className="flex items-center justify-center gap-2">
                <code className="text-white/80 text-sm bg-white/10 px-3 py-1 rounded-full">
                  {user.user_id}
                </code>
                <button
                  onClick={copyId}
                  className="text-white/80 hover:text-white transition-colors"
                >
                  {copied ? (
                    <CheckCircle className="w-4 h-4" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>
            <CardContent className="p-6">
              {/* Stats Grid */}
              <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="text-center p-4 bg-yellow-50 rounded-xl">
                  <Star className="w-5 h-5 text-yellow-500 mx-auto mb-1" />
                  <p className="text-2xl font-bold">{user.total_points}</p>
                  <p className="text-xs text-muted-foreground">Total Points</p>
                </div>
                <div className="text-center p-4 bg-orange-50 rounded-xl">
                  <ArrowUpCircle className="w-5 h-5 text-orange-500 mx-auto mb-1" />
                  <p className="text-2xl font-bold">{user.deeds_given}</p>
                  <p className="text-xs text-muted-foreground">Deeds Given</p>
                </div>
                <div className="text-center p-4 bg-green-50 rounded-xl">
                  <ArrowDownCircle className="w-5 h-5 text-green-500 mx-auto mb-1" />
                  <p className="text-2xl font-bold">{user.deeds_received}</p>
                  <p className="text-xs text-muted-foreground">
                    Deeds Received
                  </p>
                </div>
              </div>

              {/* Badges */}
              {user.badges && user.badges.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-sm font-semibold mb-2">Your Badges</h3>
                  <div className="flex gap-2">
                    {user.badges.map((badge) => {
                      const info = badgeLabels[badge];
                      return info ? (
                        <Badge
                          key={badge}
                          className="text-sm px-3 py-1"
                          style={{
                            backgroundColor: `${info.color}20`,
                            color: info.color,
                            borderColor: `${info.color}40`,
                          }}
                        >
                          {info.emoji} {info.label}
                        </Badge>
                      ) : null;
                    })}
                  </div>
                </div>
              )}

              {/* Points Breakdown */}
              <div className="bg-muted/50 rounded-xl p-4 mb-6">
                <h3 className="text-sm font-semibold mb-3">Points Breakdown</h3>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">
                      Points as giver
                    </span>
                    <span className="font-medium">{user.points_as_giver}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">
                      Points as receiver
                    </span>
                    <span className="font-medium">
                      {user.points_as_receiver}
                    </span>
                  </div>
                  <div className="border-t pt-2 flex justify-between text-sm font-bold">
                    <span>Total</span>
                    <span>{user.total_points}</span>
                  </div>
                </div>
              </div>

              <Button
                variant="outline"
                className="w-full gap-2 text-red-500 hover:text-red-600 hover:bg-red-50"
                onClick={logout}
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </Button>
            </CardContent>
          </Card>

          {/* QR Code */}
          <Card className="border-0 shadow-md">
            <CardHeader className="text-center">
              <CardTitle className="text-lg flex items-center justify-center gap-2">
                <QrCode className="w-5 h-5" />
                Your QR Code
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col items-center pb-8">
              {user.qr_code && (
                <div className="bg-white p-4 rounded-2xl shadow-inner border">
                  <img
                    src={user.qr_code}
                    alt="Your QR Code"
                    className="w-48 h-48"
                  />
                </div>
              )}
              <p className="text-sm text-muted-foreground mt-4 text-center max-w-xs">
                Others can scan this QR code to quickly log a good deed for you!
              </p>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
