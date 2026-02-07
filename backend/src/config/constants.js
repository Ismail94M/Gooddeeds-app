const CATEGORIES = [
  {
    id: "helping_hand",
    label: "Helping Hand",
    emoji: "🤝",
    icon: "HandHeart",
    color: "#F97316",
  },
  {
    id: "environment",
    label: "Environment",
    emoji: "🌱",
    icon: "Leaf",
    color: "#22C55E",
  },
  {
    id: "education",
    label: "Education",
    emoji: "📚",
    icon: "BookOpen",
    color: "#3B82F6",
  },
  {
    id: "community",
    label: "Community",
    emoji: "🏘️",
    icon: "Users",
    color: "#8B5CF6",
  },
  {
    id: "health",
    label: "Health & Wellness",
    emoji: "💪",
    icon: "Heart",
    color: "#EF4444",
  },
  {
    id: "kindness",
    label: "Acts of Kindness",
    emoji: "💛",
    icon: "Sparkles",
    color: "#EAB308",
  },
  {
    id: "mentoring",
    label: "Mentoring",
    emoji: "🧑‍🏫",
    icon: "GraduationCap",
    color: "#06B6D4",
  },
  {
    id: "donation",
    label: "Donation",
    emoji: "🎁",
    icon: "Gift",
    color: "#EC4899",
  },
  {
    id: "volunteering",
    label: "Volunteering",
    emoji: "🙋",
    icon: "HeartHandshake",
    color: "#14B8A6",
  },
  { id: "other", label: "Other", emoji: "✨", icon: "Star", color: "#A855F7" },
];

const POINTS = {
  GIVER: 1,
  RECEIVER: 2,
};

const BADGES = {
  GOLD: { min: 100, label: "Gold", emoji: "🥇", color: "#FFD700" },
  SILVER: { min: 50, label: "Silver", emoji: "🥈", color: "#C0C0C0" },
  BRONZE: { min: 20, label: "Bronze", emoji: "🥉", color: "#CD7F32" },
};

module.exports = { CATEGORIES, POINTS, BADGES };
