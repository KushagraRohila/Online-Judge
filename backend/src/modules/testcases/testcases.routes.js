const express=require("express")
const router=express.Router();
const authMiddleware=require("../auth/auth.middleware")
const adminMiddleware=require("../../common/middlewares/admin.middleware")
const controller=require("./testcases.controller")


router.post("/problems/:problemId",authMiddleware,adminMiddleware,controller.createTestCase);

router.get("/problems/:problemId",authMiddleware,adminMiddleware,controller.getTestCases);

router.get("/problems/:problemId/samples",controller.getSamples);

router.get("/:id",authMiddleware,adminMiddleware,controller.getTestCaseById);

router.delete("/:id",authMiddleware,adminMiddleware,controller.deleteTestCase);



module.exports=router;

