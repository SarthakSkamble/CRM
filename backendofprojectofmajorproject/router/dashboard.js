const express = require("express");
const router = express.Router();
const authMiddleware = require("../authmiddleware");

const Lead = require("../models/Lead");
const Contact = require("../models/Contact");
const Account = require("../models/Account");
const Opportunity = require("../models/Opportunity");
const Ticket = require("../models/Ticket");

// ⭐ Dashboard Summary API
router.get("/summary", authMiddleware, async (req, res) => {
  try {
    // Leads count
    const totalLeads = await Lead.countDocuments();
    const newLeads = await Lead.countDocuments({ status: "new" });
    const workingLeads = await Lead.countDocuments({ status: "working" });
    const convertedLeads = await Lead.countDocuments({ status: "converted" });
    const closedLeads = await Lead.countDocuments({ status: "closed" });

    // Contacts count
    const totalContacts = await Contact.countDocuments();

    // Accounts count
    const totalAccounts = await Account.countDocuments();

    // Opportunities count
    const totalOpportunities = await Opportunity.countDocuments();
    const wonOpportunities = await Opportunity.countDocuments({ stage: "closed_won" });
    const lostOpportunities = await Opportunity.countDocuments({ stage: "closed_lost" });

    // Tickets count
    const totalTickets = await Ticket.countDocuments();
    const openTickets = await Ticket.countDocuments({ status: "open" });
    const inProgressTickets = await Ticket.countDocuments({ status: "in_progress" });
    const resolvedTickets = await Ticket.countDocuments({ status: "resolved" });
    const closedTickets = await Ticket.countDocuments({ status: "closed" });

    res.json({
      leads: {
        total: totalLeads,
        new: newLeads,
        working: workingLeads,
        converted: convertedLeads,
        closed: closedLeads,
      },
      contacts: {
        total: totalContacts,
      },
      accounts: {
        total: totalAccounts,
      },
      opportunities: {
        total: totalOpportunities,
        closed_won: wonOpportunities,
        closed_lost: lostOpportunities,
      },
      tickets: {
        total: totalTickets,
        open: openTickets,
        in_progress: inProgressTickets,
        resolved: resolvedTickets,
        closed: closedTickets,
      }
    });

  } catch (err) {
    console.log(err);
    res.status(500).json({ msg: "Server error" });
  }
});

module.exports = router;
