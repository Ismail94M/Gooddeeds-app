import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Sparkles, User, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/hooks/use-toast";

export default function GetStartedPage() {
  const [displayName, setDisplayName] = useState("");
  const [loading, setLoading] = useState(false);
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  if (isAuthenticated) {
    navigate("/submit");
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(displayName || undefined);
      toast({
        title: "🎉 Welcome to GoodDeeds!",
        description: "Your account has been created. Start spreading kindness!",
        variant: "success" as any,
      });
      navigate("/submit");
    } catch (err: any) {
      toast({
        title: "Oops!",
        description: err.message || "Something went wrong",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] gradient-warm-bg flex items-center justify-center px-4 py-16">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <Card className="border-0 shadow-2xl">
          <CardHeader className="text-center pb-2">
            <motion.div
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="text-5xl mb-4"
            >
              💛
            </motion.div>
            <CardTitle className="text-2xl">Join GoodDeeds</CardTitle>
            <CardDescription>
              Create your anonymous account in seconds. No email needed!
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label
                  htmlFor="displayName"
                  className="flex items-center gap-2"
                >
                  <User className="w-4 h-4" />
                  Display Name (Optional)
                </Label>
                <Input
                  id="displayName"
                  placeholder="e.g., Kind Spirit ✨"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="h-12"
                  maxLength={50}
                />
                <p className="text-xs text-muted-foreground">
                  Leave blank for a random fun name!
                </p>
              </div>

              <Button
                type="submit"
                variant="gradient"
                size="xl"
                className="w-full gap-2"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{
                        duration: 1,
                        repeat: Infinity,
                        ease: "linear",
                      }}
                    >
                      <Sparkles className="w-5 h-5" />
                    </motion.div>
                    Creating your account...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5" />
                    Get My Unique ID
                    <ArrowRight className="w-5 h-5" />
                  </>
                )}
              </Button>

              <div className="text-center space-y-2">
                <p className="text-xs text-muted-foreground">
                  ✅ Instant anonymous account
                </p>
                <p className="text-xs text-muted-foreground">
                  ✅ Unique QR code generated
                </p>
                <p className="text-xs text-muted-foreground">
                  ✅ Start logging deeds immediately
                </p>
              </div>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
