const mongoose = require("mongoose");
require("dotenv").config()
mongoose.connect(process.env.MONGO_URI)
.then(console.log("connected"))
.catch(console.log("Not connected"))

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
    },

    password: {
      type: String,
      required: true,
      minlength: 6,
    },

    phone: {
      type: String,
      required: true,
      unique: true,
    },

    role: {
      type: String,
      enum: ["admin", "employee"],
      required: true
    },

    employeeId: {
      type: String,
      required: true,
      unique: true,
    },

    department: {
      type: String,
      required: true,
    },

    // Role-specific fields
    jobTitle: {
      type: String, // For employee: e.g., Sales Executive, Support Agent
    },

    accessLevel: {
      type: String, // For admin: superadmin / manager
      enum: ["superadmin", "manager"],
      default: "manager",
    },

    createdAt: {
      type: Date,
      default: Date.now,
    },
  }
);
const User=mongoose.model("User", userSchema);
const leadSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },        // Lead person name
    email: { type: String, required: true },
    phone: { type: String },

    status: {
      type: String,
      enum: ["new", "working", "converted", "closed"],
      default: "new"
    },

    source: { 
      type: String, 
      enum: ["website", "phone", "email", "referral", "other"], 
      default: "website"
    },

    company: { type: String },    // Company of the lead (optional)

    assignedTo: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: "User" 
    },  // employee who handles the lead

    createdBy: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: "User",
      required: true
    },

    notes: { type: String },

    createdAt: { type: Date, default: Date.now }
  }
);

const contactSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String },
    jobTitle: { type: String },

    account: { 
      type: String,   // company name for now
    },

    createdBy: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: "User",
      required: true
    },

    createdAt: { 
      type: Date, 
      default: Date.now 
    }
  }
);
const accountSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },     // Company name

    industry: { type: String },                 // IT, Finance, Retail, etc.
    website: { type: String },
    phone: { type: String },
    
    address: {
      street: { type: String },
      city: { type: String },
      state: { type: String },
      country: { type: String },
      zip: { type: String }
    },

    createdBy: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: "User",
      required: true
    },

    createdAt: { 
      type: Date, 
      default: Date.now 
    }
  }
);
const opportunitySchema = new mongoose.Schema(
  {
    name: { type: String, required: true },   // Opportunity name
    amount: { type: Number, required: true }, // Deal value
    stage: {
      type: String,
      enum: [
        "prospecting",
        "qualification",
        "proposal",
        "negotiation",
        "closed_won",
        "closed_lost"
      ],
      default: "prospecting"
    },

    closeDate: { 
      type: Date 
    },

    account: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: "Account",
      required: true
    },

    assignedTo: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: "User",
      required: true
    },

    createdBy: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: "User",
      required: true
    },

    createdAt: { 
      type: Date, 
      default: Date.now 
    }
  }
);
const ticketSchema = new mongoose.Schema(
  {
    subject: { type: String, required: true },
    description: { type: String, required: true },

    priority: {
      type: String,
      enum: ["low", "medium", "high"],
      default: "low"
    },

    status: {
      type: String,
      enum: ["open", "in_progress", "resolved", "closed"],
      default: "open"
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    },

    account: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Account"
    },

    createdAt: {
      type: Date,
      default: Date.now
    }
  }
);
const Lead= mongoose.model("Lead", leadSchema)
const Contact= mongoose.model("Contact", contactSchema);
const Account= mongoose.model("Account", accountSchema);
const Opportunity= mongoose.model("Opportunity", opportunitySchema);
const Ticket=mongoose.model("Ticket", ticketSchema);
module.exports = {User,Lead,Contact,Account,Opportunity,Ticket}
