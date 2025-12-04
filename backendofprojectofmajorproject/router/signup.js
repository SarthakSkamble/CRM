const express = require("express");
const router = express.Router();
const zod = require("zod");
const jwt = require("jsonwebtoken");
const argon2 = require("argon2");
const { User } = require("../db");
require("dotenv").config();

const userSchema = zod.object({
  name: zod.string().min(1, "Name is required"),

  email: zod.string().email("Invalid email format"),

  password: zod.string().min(6, "Password must be at least 6 characters"),

  phone: zod.string().min(10, "Phone number required"),

  role: zod.enum(["admin", "employee"], {
    required_error: "Role is required",
  }),

  employeeId: zod.string().min(1, "Employee ID is required"),

  department: zod.string().min(1, "Department is required"),

  jobTitle: zod.string().optional(),

  accessLevel: zod.enum(["superadmin", "manager"]).optional(),
});


router.post("/signup", async (req, res) => {
  const check = userSchema.safeParse(req.body);

  
  if (!check.success) {
    return res.status(400).json({
      msg: "Invalid Information",
      errors: check.error.errors
    });
  }

  const { name, email, password, phone, role, employeeId, department, jobTitle, accessLevel } = req.body;

  
  const exists = await User.findOne({ email });
  if (exists) {
    return res.status(400).json({ msg: "User already exists" });
  }

 
  const phoneExists = await User.findOne({ phone });
  if (phoneExists) {
    return res.status(400).json({ msg: "Phone number already registered" });
  }

 
  const idExists = await User.findOne({ employeeId });
  if (idExists) {
    return res.status(400).json({ msg: "Employee ID already exists" });
  }

  // Hash password
  const hashedPassword = await argon2.hash(password);

  // Create user
  const newUser = await User.create({
    name,
    email,
    password: hashedPassword,
    phone,
    role,
    employeeId,
    department,
    jobTitle,
    accessLevel,
  });

  const token = jwt.sign(
    { userid: newUser._id, role: newUser.role },
    process.env.JWT_SECRET,
    { expiresIn: "1h" }
  );

  res.status(201).json({
    msg: "Signup successful",
    token,
    user: {
      id: newUser._id,
      name: newUser.name,
      email: newUser.email,
      role: newUser.role
    }
  });
});

router.post("/signin",async (req,res)=>
{
    try {
    const { email, password } = req.body;

    // 1. Find user by firstname
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ msg: "User not found" });
    }

    // 2. Compare entered password with stored hash
    const isPasswordValid = await argon2.verify(user.password, password);
    if (!isPasswordValid) {
      return res.status(401).json({ msg: "Invalid password" });
    }

    // 3. Generate JWT token
    const token = jwt.sign(
  { userid: user._id}, 
  process.env.JWT_SECRET,
  { expiresIn: "1h" }
);


    return res.json({ msg: "Signin successful",userid:user._id, token });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Internal server error" });
  }

})

module.exports = router;
