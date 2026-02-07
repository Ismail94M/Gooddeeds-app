const mongoose = require("mongoose");
const dotenv = require("dotenv");
const { nanoid } = require("nanoid");
const QRCode = require("qrcode");
const User = require("./models/User");
const GoodDeed = require("./models/GoodDeed");
const { CATEGORIES, POINTS } = require("./config/constants");

dotenv.config();

const SAMPLE_NAMES = [
  "Sunshine Helper",
  "Kind Spirit",
  "Gentle Giant",
  "Warm Heart",
  "Bright Star",
  "Happy Hands",
  "Sweet Soul",
  "Golden Light",
  "Caring Hero",
  "Joyful Giver",
  "Peace Maker",
  "Hope Bringer",
  "Love Warrior",
  "Dream Weaver",
  "Smile Maker",
  "Grace Walker",
  "Noble Knight",
  "Angel Wings",
  "Pure Heart",
  "Brave Soul",
];

const DEED_DESCRIPTIONS = {
  helping_hand: [
    "Helped carry groceries for an elderly neighbor 🛒",
    "Fixed a flat tire for a stranger on the road 🔧",
    "Helped a lost tourist find their hotel 🗺️",
    "Assisted someone with heavy luggage at the airport ✈️",
  ],
  environment: [
    "Planted 5 trees in the community park 🌳",
    "Organized a beach cleanup drive 🏖️",
    "Set up recycling bins in the neighborhood ♻️",
    "Started a community garden project 🌻",
  ],
  education: [
    "Tutored a student in math for free 📐",
    "Donated books to the local library 📖",
    "Taught coding to kids at the community center 💻",
    "Mentored a college student on career choices 🎓",
  ],
  community: [
    "Organized a neighborhood potluck dinner 🍲",
    "Started a community watch program 👀",
    "Helped paint the community center walls 🎨",
    "Set up a free Wi-Fi hotspot for neighbors 📶",
  ],
  health: [
    "Organized a free yoga session in the park 🧘",
    "Donated blood at the local hospital 🩸",
    "Prepared healthy meals for elderly neighbors 🥗",
    "Led a group meditation session 🧠",
  ],
  kindness: [
    "Left encouraging sticky notes around the office 💌",
    "Bought coffee for the person behind in line ☕",
    "Wrote thank-you cards for essential workers 💝",
    "Complimented 10 strangers throughout the day 😊",
  ],
  mentoring: [
    "Mentored a junior developer for 3 months 👨‍💻",
    "Guided a teen through college applications 📝",
    "Shared career advice with new graduates 🎯",
    "Led a workshop on resume building 📋",
  ],
  donation: [
    "Donated winter clothes to a shelter 🧥",
    "Contributed toys to children's hospital 🧸",
    "Funded a scholarship for a student 🏆",
    "Donated laptops to underprivileged students 💻",
  ],
  volunteering: [
    "Volunteered at a soup kitchen for the weekend 🍜",
    "Helped at the animal shelter 🐾",
    "Spent the day at a senior care facility 👴",
    "Participated in Habitat for Humanity build 🏠",
  ],
  other: [
    "Did something wonderful and unexpected ✨",
    "Spread joy in a unique and creative way 🎭",
    "Made someone's day with a surprise 🎉",
    "Created positive change in an innovative way 💡",
  ],
};

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("✅ Connected to MongoDB");

    // Clear existing data
    await User.deleteMany({});
    await GoodDeed.deleteMany({});
    console.log("🗑️  Cleared existing data");

    // Create users
    const users = [];
    for (let i = 0; i < SAMPLE_NAMES.length; i++) {
      const user_id = "GD-" + nanoid(10);
      const qr_code = await QRCode.toDataURL(user_id, {
        width: 300,
        margin: 2,
        color: { dark: "#1e293b", light: "#ffffff" },
      });

      const user = await User.create({
        user_id,
        display_name: SAMPLE_NAMES[i],
        qr_code,
        total_points: 0,
        deeds_given: 0,
        deeds_received: 0,
        points_as_giver: 0,
        points_as_receiver: 0,
      });
      users.push(user);
    }
    console.log(`👥 Created ${users.length} users`);

    // Create good deeds
    const deeds = [];
    const now = Date.now();

    for (let i = 0; i < 100; i++) {
      // Pick random giver and receiver (ensuring they're different)
      let giverIdx = Math.floor(Math.random() * users.length);
      let receiverIdx;
      do {
        receiverIdx = Math.floor(Math.random() * users.length);
      } while (receiverIdx === giverIdx);

      const giver = users[giverIdx];
      const receiver = users[receiverIdx];

      const catIdx = Math.floor(Math.random() * CATEGORIES.length);
      const category = CATEGORIES[catIdx].id;
      const descriptions = DEED_DESCRIPTIONS[category];
      const description =
        descriptions[Math.floor(Math.random() * descriptions.length)];

      // Random date in last 30 days
      const daysAgo = Math.floor(Math.random() * 30);
      const hoursAgo = Math.floor(Math.random() * 24);
      const timestamp = new Date(now - daysAgo * 86400000 - hoursAgo * 3600000);

      const deed = await GoodDeed.create({
        deed_id: "DEED-" + nanoid(12),
        giver_user_id: giver.user_id,
        receiver_user_id: receiver.user_id,
        category,
        description,
        giver_points: POINTS.GIVER,
        receiver_points: POINTS.RECEIVER,
        timestamp,
      });
      deeds.push(deed);

      // Update user stats
      giver.total_points += POINTS.GIVER;
      giver.points_as_giver += POINTS.GIVER;
      giver.deeds_given += 1;

      receiver.total_points += POINTS.RECEIVER;
      receiver.points_as_receiver += POINTS.RECEIVER;
      receiver.deeds_received += 1;
    }

    // Save updated user stats and badges
    for (const user of users) {
      user.updateBadges();
      await user.save();
    }

    console.log(`📝 Created ${deeds.length} good deeds`);
    console.log("\n🌟 Seed data created successfully!");
    console.log(`\n📋 Sample user IDs for testing:`);
    users.slice(0, 5).forEach((u) => {
      console.log(`   ${u.display_name}: ${u.user_id} (${u.total_points} pts)`);
    });

    process.exit(0);
  } catch (error) {
    console.error("❌ Seed error:", error);
    process.exit(1);
  }
}

seed();
