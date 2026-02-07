import { Heart } from "lucide-react";
import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="border-t bg-gradient-to-b from-transparent to-yellow-50/50 mt-16">
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="text-xl">💛</span>
            <span className="font-bold gradient-text">GoodDeeds</span>
            <span className="text-sm text-muted-foreground">
              — Rewarding Kindness
            </span>
          </div>

          <div className="flex items-center gap-6 text-sm text-muted-foreground">
            <Link
              to="/feed"
              className="hover:text-foreground transition-colors"
            >
              Feed
            </Link>
            <Link
              to="/leaderboard"
              className="hover:text-foreground transition-colors"
            >
              Leaderboard
            </Link>
            <Link
              to="/analytics"
              className="hover:text-foreground transition-colors"
            >
              Analytics
            </Link>
          </div>

          <div className="flex items-center gap-1 text-sm text-muted-foreground">
            Made with{" "}
            <Heart className="w-3.5 h-3.5 text-red-400 fill-red-400" /> for the
            community
          </div>
        </div>
      </div>
    </footer>
  );
}
