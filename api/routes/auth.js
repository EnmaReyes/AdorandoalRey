const express = require ("express");
const { register, login, logout, me } = require("../controllers/auth.js");


const router = express.Router()

router.get("/me", me)
router.post("/register", register)
router.post("/login", login)
router.post("/logout", logout)

module.exports = router;
