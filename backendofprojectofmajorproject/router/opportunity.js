const express = require("express");
const router = express.Router();
const { User, Lead, Contact,Account,Opportunity } = require("../db");
const authMiddleware = require("../authmiddleware");
const { z } = require("zod");


// Zod schema
const opportunitySchema = z.object({
  name: z.string().min(1),
  amount: z.number().min(1),

  stage: z.enum([
    "prospecting",
    "qualification",
    "proposal",
    "negotiation",
    "closed_won",
    "closed_lost"
  ]).optional(),

  closeDate: z.string().optional(),

  account: z.string().min(1),
  assignedTo: z.string().min(1)
});


// ⭐ Create Opportunity
router.post("/create", authMiddleware, async (req, res) => {
  const check = opportunitySchema.safeParse(req.body);

  if (!check.success) {
    return res.status(400).json({
      msg: "Invalid data",
      errors: check.error.errors
    });
  }

  const { name, amount, stage, closeDate, account, assignedTo } = req.body;

  const opportunity = await Opportunity.create({
    name,
    amount,
    stage: stage || "prospecting",
    closeDate,
    account,
    assignedTo,
    createdBy: req.user.id
  });

  res.json({ msg: "Opportunity created", opportunity });
});


// ⭐ Get all opportunities
router.get("/all", authMiddleware, async (req, res) => {
  const opportunities = await Opportunity.find()
    .populate("account", "name")
    .populate("assignedTo", "name email")
    .populate("createdBy", "name email");

  res.json(opportunities);
});


// ⭐ Get my opportunities
router.get("/my", authMiddleware, async (req, res) => {
  const opportunities = await Opportunity.find({ assignedTo: req.user.id })
    .populate("account", "name");

  res.json(opportunities);
});


// ⭐ Update opportunity
router.put("/update/:id", authMiddleware, async (req, res) => {
  const updated = await Opportunity.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true }
  );

  res.json({ msg: "Opportunity updated", updated });
});


// ⭐ Change stage
router.put("/stage/:id", authMiddleware, async (req, res) => {
  const { stage } = req.body;

  const validStages = [
    "prospecting",
    "qualification",
    "proposal",
    "negotiation",
    "closed_won",
    "closed_lost"
  ];

  if (!validStages.includes(stage)) {
    return res.status(400).json({ msg: "Invalid stage" });
  }

  const updated = await Opportunity.findByIdAndUpdate(
    req.params.id,
    { stage },
    { new: true }
  );

  res.json({ msg: "Stage updated", updated });
});


// ⭐ Delete opportunity
router.delete("/delete/:id", authMiddleware, async (req, res) => {
  await Opportunity.findByIdAndDelete(req.params.id);
  res.json({ msg: "Opportunity deleted" });
});


module.exports = router;
