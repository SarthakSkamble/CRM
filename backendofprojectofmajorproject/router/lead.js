const express = require("express");
const router = express.Router();
const { User, Lead, Contact,Account,Ticket } = require("../db");
const auth = require("../authmiddleware");
const z = require("zod");

const leadSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  phone: z.string().optional(),
  company: z.string().optional(),
  source: z.enum(["website", "phone", "email", "referral", "other"]).optional(),
  notes: z.string().optional(),
});

// Create Lead
router.post("/create", auth, async (req, res) => {
  const check = leadSchema.safeParse(req.body);
  if (!check.success) {
    return res.status(400).json({ msg: "Invalid data", errors: check.error.errors });
  }

  const { name, email, phone, company, source, notes } = req.body;

  const lead = await Lead.create({
    name,
    email,
    phone,
    company,
    source,
    notes,
    status: "new",
    createdBy: req.user.id,     // FIXED
    assignedTo: req.user.id     // FIXED
  });

  res.json({ msg: "Lead created", lead });
});

// Get all leads
router.get("/all", auth, async (req, res) => {
  const leads = await Lead.find().populate("assignedTo", "name email role");
  res.json(leads);
});

// Get my leads
router.get("/my", auth, async (req, res) => {
  const leads = await Lead.find({ assignedTo: req.user.id });
  res.json(leads);
});

// Update lead
router.put("/update/:id", auth, async (req, res) => {
  const updated = await Lead.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json({ msg: "Lead updated", updated });
});

// Change lead status
router.put("/status/:id", auth, async (req, res) => {
  const { status } = req.body;

  if (!["new", "working", "converted", "closed"].includes(status)) {
    return res.status(400).json({ msg: "Invalid status" });
  }

  const updated = await Lead.findByIdAndUpdate(req.params.id, { status }, { new: true });
  res.json({ msg: "Status updated", updated });
});

// Delete lead
router.delete("/delete/:id", auth, async (req, res) => {
  await Lead.findByIdAndDelete(req.params.id);
  res.json({ msg: "Lead deleted" });
});

// ⭐ Convert Lead → Contact + Account
router.put("/convert/:id", auth, async (req, res) => {
  try {
    const leadId = req.params.id;

    // 1️⃣ Find the lead
    const lead = await Lead.findById(leadId);
    if (!lead) {
      return res.status(404).json({ msg: "Lead not found" });
    }

    // If already converted
    if (lead.status === "converted") {
      return res.status(400).json({ msg: "Lead already converted" });
    }

    // 2️⃣ Create Account (company)
    const account = await Account.create({
      name: lead.company || `${lead.name}'s Company`,
      createdBy: req.user.id
    });

    // 3️⃣ Create Contact (person)
    const contact = await Contact.create({
      name: lead.name,
      email: lead.email,
      phone: lead.phone,
      jobTitle: "Not provided",
      account: account._id,
      createdBy: req.user.id
    });

    // 4️⃣ Update Lead status → converted
    lead.status = "converted";
    await lead.save();

    res.json({
      msg: "Lead converted successfully",
      lead,
      account,
      contact
    });

  } catch (err) {
    console.log(err);
    res.status(500).json({ msg: "Server error" });
  }
});


module.exports = router;
