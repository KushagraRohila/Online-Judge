const express = require("express");
const router = express.Router();
const authController = require("./auth.controller");
const authMiddleware = require("./auth.middleware");

router.get("/profile", authMiddleware, authController.getUserProfile);  

router.post("/register",authController.register);

router.post("/login",authController.login);

module.exports = router;