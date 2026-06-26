const express = require("express");
const router = express.Router();

const controller = require("./run.controller");
const authMiddleware = require("../auth/auth.middleware");

router.post(
    "/",
    authMiddleware,
    controller.runCode
);

module.exports = router;