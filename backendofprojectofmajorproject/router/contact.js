const express = require("express");
const router = express.Router();
const { User, Lead, Contact } = require("../db");
const authMiddleware = require("../authmiddleware");
const { z } = require("zod");

// Zod schema
const contactSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  phone: z.string().optional(),
  jobTitle: z.string().optional(),
  account: z.string().optional()
});



// ⭐ Create Contact
router.post("/create", authMiddleware, async (req, res) => {
  const check = contactSchema.safeParse(req.body);

  if (!check.success) {
    return res.status(400).json({
      msg: "Invalid data",
      errors: check.error.errors
    });
  }

  const { name, email, phone, jobTitle, account } = req.body;

  const contact = await Contact.create({
    name,
    email,
    phone,
    jobTitle,
    account,
    createdBy: req.user.id
  });

  res.json({ msg: "Contact created", contact });
});


// ⭐ Get all Contacts
router.get("/all", authMiddleware, async (req, res) => {
  const contacts = await Contact.find().populate("createdBy", "name email role");
  res.json(contacts);
});


// ⭐ Get my Contacts
router.get("/my", authMiddleware, async (req, res) => {
  const contacts = await Contact.find({ createdBy: req.user.id });
  res.json(contacts);
});


// ⭐ Update Contact
router.put("/update/:id", authMiddleware, async (req, res) => {
  const updated = await Contact.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true }
  );

  res.json({ msg: "Contact updated", updated });
});


// ⭐ Delete Contact
router.delete("/delete/:id", authMiddleware, async (req, res) => {
  await Contact.findByIdAndDelete(req.params.id);
  res.json({ msg: "Contact deleted" });
});

module.exports = router;
