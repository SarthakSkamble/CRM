const express=require("express")
const router=express.Router()
const lead=require("../router/lead")
const contact=require("../router/contact")
const account=require("../router/account")
const opportunity=require("../router/opportunity")
const ticket=require("../router/ticket")
router.use("/lead",lead)
router.use("/contact",contact)
router.use("/account",account)
router.use("/opportunity",opportunity)
router.use("/ticket",ticket)

module.exports=router