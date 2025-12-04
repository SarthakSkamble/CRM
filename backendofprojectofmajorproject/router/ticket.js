const express = require("express");
const router = express.Router();
const { User, Lead, Contact,Account,Ticket } = require("../db");
const authMiddleware = require("../authmiddleware");
const { z } = require("zod");

// Zod schema
const ticketSchema = z.object({
  subject: z.string().min(1),
  description: z.string().min(1),
  priority: z.enum(["low", "medium", "high"]).optional(),
  account: z.string().optional(),
  assignedTo: z.string().optional()
});


// ⭐ Create Ticket
router.post("/create", authMiddleware, async (req, res) => {
  const check = ticketSchema.safeParse(req.body);

  if (!check.success) {
    return res.status(400).json({
      msg: "Invalid ticket data",
      errors: check.error.errors
    });
  }

  const { subject, description, priority, account, assignedTo } = req.body;

  const ticket = await Ticket.create({
    subject,
    description,
    priority: priority || "low",
    account,
    assignedTo,
    status: "open",
    createdBy: req.user.id
  });

  res.json({ msg: "Ticket created", ticket });
});


// ⭐ Get all tickets (admin/support team)
router.get("/all", authMiddleware, async (req, res) => {
  const tickets = await Ticket.find()
    .populate("createdBy", "name email")
    .populate("assignedTo", "name email")
    .populate("account", "name");

  res.json(tickets);
});


// ⭐ Get logged-in user's tickets
router.get("/my", authMiddleware, async (req, res) => {
  const tickets = await Ticket.find({ createdBy: req.user.id });
  res.json(tickets);
});


// ⭐ Update Ticket
router.put("/update/:id", authMiddleware, async (req, res) => {
  const updated = await Ticket.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true }
  );

  res.json({ msg: "Ticket updated", updated });
});


// ⭐ Change Ticket Status
router.put("/status/:id", authMiddleware, async (req, res) => {
  const { status } = req.body;

  const validStatuses = ["open", "in_progress", "resolved", "closed"];

  if (!validStatuses.includes(status)) {
    return res.status(400).json({ msg: "Invalid status" });
  }

  const updated = await Ticket.findByIdAndUpdate(
    req.params.id,
    { status },
    { new: true }
  );

  res.json({ msg: "Status updated", updated });
});


// ⭐ Assign Ticket to an Employee
router.put("/assign/:id", authMiddleware, async (req, res) => {
  const { assignedTo } = req.body;

  if (!assignedTo) {
    return res.status(400).json({ msg: "assignedTo is required" });
  }

  const updated = await Ticket.findByIdAndUpdate(
    req.params.id,
    { assignedTo },
    { new: true }
  );

  res.json({ msg: "Ticket assigned", updated });
});


// ⭐ Delete Ticket
router.delete("/delete/:id", authMiddleware, async (req, res) => {
  await Ticket.findByIdAndDelete(req.params.id);
  res.json({ msg: "Ticket deleted" });
});



module.exports = router;
