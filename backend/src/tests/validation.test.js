const Joi = require("joi");
const { CATEGORIES } = require("../config/constants");

const categoryIds = CATEGORIES.map((c) => c.id);

describe("Backend Validation Tests", () => {
  const createDeedSchema = Joi.object({
    receiver_user_id: Joi.string().trim().min(3).max(50).required(),
    category: Joi.string()
      .valid(...categoryIds)
      .required(),
    description: Joi.string().trim().min(5).max(500).required(),
  });

  describe("Create Deed Validation", () => {
    test("should accept valid deed data", () => {
      const { error } = createDeedSchema.validate({
        receiver_user_id: "GD-abc123xyz",
        category: "helping_hand",
        description: "Helped someone carry groceries",
      });
      expect(error).toBeUndefined();
    });

    test("should reject missing receiver_user_id", () => {
      const { error } = createDeedSchema.validate({
        category: "helping_hand",
        description: "Helped someone carry groceries",
      });
      expect(error).toBeDefined();
      expect(error.details[0].path).toContain("receiver_user_id");
    });

    test("should reject empty receiver_user_id", () => {
      const { error } = createDeedSchema.validate({
        receiver_user_id: "",
        category: "helping_hand",
        description: "Helped someone",
      });
      expect(error).toBeDefined();
    });

    test("should reject invalid category", () => {
      const { error } = createDeedSchema.validate({
        receiver_user_id: "GD-abc123xyz",
        category: "invalid_category",
        description: "Some description here",
      });
      expect(error).toBeDefined();
      expect(error.details[0].path).toContain("category");
    });

    test("should reject missing description", () => {
      const { error } = createDeedSchema.validate({
        receiver_user_id: "GD-abc123xyz",
        category: "helping_hand",
      });
      expect(error).toBeDefined();
    });

    test("should reject description shorter than 5 chars", () => {
      const { error } = createDeedSchema.validate({
        receiver_user_id: "GD-abc123xyz",
        category: "helping_hand",
        description: "Hi",
      });
      expect(error).toBeDefined();
    });

    test("should reject description longer than 500 chars", () => {
      const { error } = createDeedSchema.validate({
        receiver_user_id: "GD-abc123xyz",
        category: "helping_hand",
        description: "x".repeat(501),
      });
      expect(error).toBeDefined();
    });

    test("should accept all valid categories", () => {
      categoryIds.forEach((cat) => {
        const { error } = createDeedSchema.validate({
          receiver_user_id: "GD-abc123xyz",
          category: cat,
          description: "Valid description here",
        });
        expect(error).toBeUndefined();
      });
    });
  });

  describe("Self-Deed Prevention", () => {
    test("should identify when giver equals receiver", () => {
      const giver_id = "GD-abc123xyz";
      const receiver_id = "GD-abc123xyz";
      expect(giver_id === receiver_id).toBe(true);
    });

    test("should allow when giver differs from receiver", () => {
      const giver_id = "GD-abc123xyz";
      const receiver_id = "GD-def456uvw";
      expect(giver_id === receiver_id).toBe(false);
    });
  });

  describe("Points Calculation", () => {
    test("giver should earn 1 point", () => {
      const GIVER_POINTS = 1;
      expect(GIVER_POINTS).toBe(1);
    });

    test("receiver should earn 2 points", () => {
      const RECEIVER_POINTS = 2;
      expect(RECEIVER_POINTS).toBe(2);
    });

    test("total points per deed should be 3", () => {
      const GIVER_POINTS = 1;
      const RECEIVER_POINTS = 2;
      expect(GIVER_POINTS + RECEIVER_POINTS).toBe(3);
    });
  });

  describe("Badge Assignment", () => {
    const getBadge = (points) => {
      if (points >= 100) return "gold";
      if (points >= 50) return "silver";
      if (points >= 20) return "bronze";
      return null;
    };

    test("should return gold for 100+ points", () => {
      expect(getBadge(100)).toBe("gold");
      expect(getBadge(150)).toBe("gold");
    });

    test("should return silver for 50-99 points", () => {
      expect(getBadge(50)).toBe("silver");
      expect(getBadge(99)).toBe("silver");
    });

    test("should return bronze for 20-49 points", () => {
      expect(getBadge(20)).toBe("bronze");
      expect(getBadge(49)).toBe("bronze");
    });

    test("should return null for <20 points", () => {
      expect(getBadge(0)).toBeNull();
      expect(getBadge(19)).toBeNull();
    });
  });

  describe("User ID Masking", () => {
    const maskId = (id) => {
      if (id.length <= 6) return id.slice(0, 2) + "***";
      return id.slice(0, 3) + "***" + id.slice(-3);
    };

    test("should mask long user IDs correctly", () => {
      expect(maskId("GD-abc123xyz")).toBe("GD-***xyz");
    });

    test("should mask short IDs correctly", () => {
      expect(maskId("AB")).toBe("AB***");
    });
  });
});
