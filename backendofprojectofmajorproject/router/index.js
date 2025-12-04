const express=require("express")
const router=express.Router()
const signup=require("./signup")
const leadmodule=require("../modules/LeadModule")
router.use("/register",signup)
router.use("/leadmodule",leadmodule)
module.exports=router