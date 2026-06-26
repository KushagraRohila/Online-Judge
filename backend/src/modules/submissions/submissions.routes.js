const express=require("express");
const router=express.Router();
const controller=require("./submissions.controller");
const authMiddleware=require("../auth/auth.middleware");
const adminMiddleware=require("../../common/middlewares/admin.middleware");


router.post("/problem/:problemId",authMiddleware,controller.createSubmission);

router.get("/user",authMiddleware,controller.getSubmissionsByUser)

router.get("/problem/:problemId",authMiddleware,adminMiddleware,controller.getSubmissionsByProblemId);

router.get("/problem/:problemId/user",authMiddleware,controller.getSubmissionsByUserAndProblem);

router.get("/:id",authMiddleware,controller.getSubmissionById);

router.get("/problem/:problemId/latest",authMiddleware,controller.getLatestSubmission);

module.exports=router;