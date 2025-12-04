const express = require("express");
const router = express.Router();
const { User, Lead, Contact,Account } = require("../db");
const authMiddleware = require("../authmiddleware");
const { z } = require("zod");


// Zod schema again (you can import from validators)
const accountSchema = z.object({
  name: z.string().min(1),
  industry: z.string().optional(),
  website: z.string().optional(),
  phone: z.string().optional(),

  address: z.object({
      street: z.string().optional(),
      city: z.string().optional(),
      state: z.string().optional(),
      country: z.string().optional(),
      zip: z.string().optional()
  }).optional()
});


// ⭐ Create Account
router.post("/create", authMiddleware, async (req, res) => {
  const check = accountSchema.safeParse(req.body);

  if (!check.success) {
    return res.status(400).json({
      msg: "Invalid data",
      errors: check.error.errors
    });
  }

  const account = await Account.create({
    ...req.body,
    createdBy: req.user.id
  });

  res.json({ msg: "Account created", account });
});


// ⭐ Get all accounts
router.get("/all", authMiddleware, async (req, res) => {
  const accounts = await Account.find().populate("createdBy", "name email role");
  res.json(accounts);
});


// ⭐ Get my accounts
router.get("/my", authMiddleware, async (req, res) => {
  const accounts = await Account.find({ createdBy: req.user.id });
  res.json(accounts);
});


// ⭐ Update Account
router.put("/update/:id", authMiddleware, async (req, res) => {
  const updated = await Account.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true }
  );

  res.json({ msg: "Account updated", updated });
});


// ⭐ Delete Account
router.delete("/delete/:id", authMiddleware, async (req, res) => {
  await Account.findByIdAndDelete(req.params.id);
  res.json({ msg: "Account deleted" });
});


module.exports = router;
