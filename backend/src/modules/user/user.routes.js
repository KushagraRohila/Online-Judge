const express = require("express");
const router = express.Router();

const controller = require("./user.controller");
const authMiddleware = require("../auth/auth.middleware");

router.get(
    "/me/stats",
    authMiddleware,
    controller.getStats
);

router.get(
    "/me/solved",
    authMiddleware,
    controller.getSolvedProblems
);

module.exports = router;