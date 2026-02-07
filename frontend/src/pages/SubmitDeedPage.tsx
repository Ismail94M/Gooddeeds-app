import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  QrCode,
  Send,
  Keyboard,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Camera,
  X,
} from "lucide-react";
import confetti from "canvas-confetti";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/context/AuthContext";
import { createDeed, validateUserId, getCategories } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import type { Category } from "@/lib/types";

export default function SubmitDeedPage() {
  const { user, token, isAuthenticated, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const scannerRef = useRef<HTMLDivElement>(null);

  const [inputMode, setInputMode] = useState<"manual" | "qr">("manual");
  const [receiverId, setReceiverId] = useState("");
  const [receiverValid, setReceiverValid] = useState<boolean | null>(null);
  const [receiverName, setReceiverName] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<any>(null);
  const [selfError, setSelfError] = useState(false);
  const [scannerActive, setScannerActive] = useState(false);

  const { data: categoriesData } = useQuery({
    queryKey: ["categories"],
    queryFn: getCategories,
  });

  const categories: Category[] = categoriesData?.data || [];

  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/get-started");
    }
  }, [isAuthenticated, navigate]);

  // Validate receiver ID
  const handleValidateReceiver = async (id: string) => {
    if (!id || id.length < 3) {
      setReceiverValid(null);
      setReceiverName("");
      setSelfError(false);
      return;
    }

    // Self-submission check (frontend enforcement)
    if (user && id === user.user_id) {
      setSelfError(true);
      setReceiverValid(false);
      setReceiverName("");
      return;
    }

    setSelfError(false);

    try {
      const res = await validateUserId(id);
      setReceiverValid(true);
      setReceiverName(res.data.display_name || res.data.masked_id);
    } catch {
      setReceiverValid(false);
      setReceiverName("");
    }
  };

  // Debounced validation
  useEffect(() => {
    const timeout = setTimeout(() => {
      handleValidateReceiver(receiverId);
    }, 500);
    return () => clearTimeout(timeout);
  }, [receiverId]);

  // QR Scanner
  const startScanner = async () => {
    setScannerActive(true);
    try {
      const { Html5Qrcode } = await import("html5-qrcode");
      const scanner = new Html5Qrcode("qr-reader");
      await scanner.start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 250, height: 250 } },
        (decodedText) => {
          setReceiverId(decodedText);
          setInputMode("manual");
          scanner.stop().catch(() => {});
          setScannerActive(false);
        },
        () => {},
      );
    } catch (err) {
      toast({
        title: "Camera Error",
        description: "Could not access camera. Please enter the ID manually.",
        variant: "destructive",
      });
      setScannerActive(false);
    }
  };

  const stopScanner = () => {
    setScannerActive(false);
    setInputMode("manual");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!token) return;

    // Frontend self-submission check
    if (user && receiverId === user.user_id) {
      toast({
        title: "💛 Nice try!",
        description:
          "Good deeds are meant for others. You cannot log a deed for yourself!",
        variant: "destructive",
      });
      return;
    }

    if (!receiverValid) {
      toast({
        title: "Invalid Receiver",
        description: "Please enter a valid user ID.",
        variant: "destructive",
      });
      return;
    }

    setSubmitting(true);
    try {
      const res = await createDeed(token, {
        receiver_user_id: receiverId,
        category,
        description,
      });

      setSuccess(res.data);
      await refreshProfile();

      // 🎉 Confetti celebration!
      confetti({
        particleCount: 150,
        spread: 80,
        origin: { y: 0.6 },
        colors: ["#FBBF24", "#F97316", "#EC4899", "#22C55E", "#8B5CF6"],
      });

      // Second burst
      setTimeout(() => {
        confetti({
          particleCount: 80,
          angle: 60,
          spread: 55,
          origin: { x: 0 },
          colors: ["#FBBF24", "#F97316"],
        });
        confetti({
          particleCount: 80,
          angle: 120,
          spread: 55,
          origin: { x: 1 },
          colors: ["#EC4899", "#8B5CF6"],
        });
      }, 300);
    } catch (err: any) {
      toast({
        title: "Submission Failed",
        description: err.message || "Could not submit the deed.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setReceiverId("");
    setReceiverValid(null);
    setReceiverName("");
    setCategory("");
    setDescription("");
    setSuccess(null);
    setSelfError(false);
  };

  // Success screen
  if (success) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-4 py-16">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-md text-center"
        >
          <Card className="border-0 shadow-2xl overflow-hidden">
            <div className="gradient-warm p-8">
              <motion.div
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 1.5, repeat: Infinity }}
                className="text-7xl mb-4"
              >
                🎉
              </motion.div>
              <h2 className="text-2xl font-bold text-white mb-2">Amazing!</h2>
              <p className="text-white/90">Good deed logged successfully!</p>
            </div>
            <CardContent className="p-8 space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-orange-50 rounded-xl p-4 text-center">
                  <p className="text-sm text-muted-foreground mb-1">
                    You earned
                  </p>
                  <p className="text-3xl font-bold text-orange-500">
                    +{success.giver_points_earned}
                  </p>
                  <p className="text-xs text-muted-foreground">point</p>
                </div>
                <div className="bg-yellow-50 rounded-xl p-4 text-center">
                  <p className="text-sm text-muted-foreground mb-1">
                    Receiver earned
                  </p>
                  <p className="text-3xl font-bold text-yellow-500">
                    +{success.receiver_points_earned}
                  </p>
                  <p className="text-xs text-muted-foreground">points</p>
                </div>
              </div>

              {success.category && (
                <div className="flex items-center justify-center gap-2">
                  <Badge variant="secondary" className="text-base px-3 py-1">
                    {success.category.emoji} {success.category.label}
                  </Badge>
                </div>
              )}

              <p className="text-sm text-muted-foreground bg-muted/50 rounded-lg p-3">
                "{success.description}"
              </p>

              <div className="flex gap-3">
                <Button
                  onClick={resetForm}
                  variant="gradient"
                  className="flex-1 gap-2"
                >
                  <Sparkles className="w-4 h-4" />
                  Log Another Deed
                </Button>
                <Button
                  onClick={() => navigate("/feed")}
                  variant="outline"
                  className="flex-1"
                >
                  View Feed
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-[80vh] py-8 md:py-16 px-4">
      <div className="container mx-auto max-w-2xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-3xl md:text-4xl font-bold mb-3">
            Log a Good Deed 💛
          </h1>
          <p className="text-muted-foreground">
            Recognize someone's kindness. You'll earn <strong>1 point</strong>,
            and they'll earn <strong>2 points</strong>!
          </p>
        </motion.div>

        <Card className="border-0 shadow-xl">
          <CardHeader>
            <CardTitle className="text-lg">New Good Deed</CardTitle>
            <CardDescription>
              Fill in the details below to log a good deed for someone.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Input Mode Toggle */}
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant={inputMode === "manual" ? "default" : "outline"}
                  size="sm"
                  className="gap-2"
                  onClick={() => {
                    setInputMode("manual");
                    stopScanner();
                  }}
                >
                  <Keyboard className="w-4 h-4" />
                  Enter ID
                </Button>
                <Button
                  type="button"
                  variant={inputMode === "qr" ? "default" : "outline"}
                  size="sm"
                  className="gap-2"
                  onClick={() => {
                    setInputMode("qr");
                    startScanner();
                  }}
                >
                  <QrCode className="w-4 h-4" />
                  Scan QR
                </Button>
              </div>

              {/* QR Scanner */}
              <AnimatePresence>
                {inputMode === "qr" && scannerActive && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="relative rounded-xl overflow-hidden bg-black"
                  >
                    <div id="qr-reader" ref={scannerRef} className="w-full" />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="absolute top-2 right-2 bg-white/80 hover:bg-white"
                      onClick={stopScanner}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Receiver ID */}
              <div className="space-y-2">
                <Label htmlFor="receiverId" className="flex items-center gap-2">
                  <QrCode className="w-4 h-4" />
                  Receiver User ID
                </Label>
                <div className="relative">
                  <Input
                    id="receiverId"
                    placeholder="e.g., GD-abc123xyz"
                    value={receiverId}
                    onChange={(e) => setReceiverId(e.target.value.trim())}
                    className={`h-12 pr-10 ${
                      selfError
                        ? "border-red-500 focus-visible:ring-red-500"
                        : receiverValid === true
                          ? "border-green-500 focus-visible:ring-green-500"
                          : receiverValid === false
                            ? "border-red-500 focus-visible:ring-red-500"
                            : ""
                    }`}
                  />
                  {receiverValid === true && (
                    <CheckCircle2 className="absolute right-3 top-3.5 w-5 h-5 text-green-500" />
                  )}
                  {(receiverValid === false || selfError) &&
                    receiverId.length >= 3 && (
                      <AlertCircle className="absolute right-3 top-3.5 w-5 h-5 text-red-500" />
                    )}
                </div>

                {/* Status messages */}
                <AnimatePresence>
                  {selfError && (
                    <motion.p
                      initial={{ opacity: 0, y: -5 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="text-sm text-red-500 flex items-center gap-1"
                    >
                      <AlertCircle className="w-3.5 h-3.5" />
                      💛 Good deeds are meant for others! You can't log one for
                      yourself.
                    </motion.p>
                  )}
                  {!selfError && receiverValid === true && receiverName && (
                    <motion.p
                      initial={{ opacity: 0, y: -5 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="text-sm text-green-600 flex items-center gap-1"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Found: {receiverName} ✨
                    </motion.p>
                  )}
                  {!selfError &&
                    receiverValid === false &&
                    receiverId.length >= 3 && (
                      <motion.p
                        initial={{ opacity: 0, y: -5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="text-sm text-red-500 flex items-center gap-1"
                      >
                        <AlertCircle className="w-3.5 h-3.5" />
                        User not found. Please check the ID and try again.
                      </motion.p>
                    )}
                </AnimatePresence>
              </div>

              {/* Category */}
              <div className="space-y-2">
                <Label>Category</Label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setCategory(cat.id)}
                      className={`flex items-center gap-2 p-3 rounded-xl border-2 text-sm font-medium transition-all duration-200 hover:shadow-md ${
                        category === cat.id
                          ? "border-primary bg-primary/5 shadow-md"
                          : "border-transparent bg-muted/50 hover:bg-muted"
                      }`}
                    >
                      <span className="text-lg">{cat.emoji}</span>
                      <span className="truncate">{cat.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Description */}
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  placeholder="Describe the good deed... e.g., Helped carry groceries for an elderly neighbor 🛒"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="min-h-[100px]"
                  maxLength={500}
                />
                <p className="text-xs text-muted-foreground text-right">
                  {description.length}/500
                </p>
              </div>

              {/* Submit */}
              <Button
                type="submit"
                variant="gradient"
                size="xl"
                className="w-full gap-2"
                disabled={
                  submitting ||
                  !receiverValid ||
                  !category ||
                  description.length < 5 ||
                  selfError
                }
              >
                {submitting ? (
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
                    Submitting...
                  </>
                ) : (
                  <>
                    <Send className="w-5 h-5" />
                    Submit Good Deed
                    <Sparkles className="w-5 h-5" />
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
