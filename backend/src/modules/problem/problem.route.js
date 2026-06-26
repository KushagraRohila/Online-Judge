const express=require("express");
const router=express.Router();
const AuthMiddleware=require("../auth/auth.middleware");
const AdminMiddleware=require("../../common/middlewares/admin.middleware");
const problemController=require("./problem.controller");




router.post("/",AuthMiddleware,AdminMiddleware,problemController.createProblem);

router.patch("/:id",AuthMiddleware,AdminMiddleware,problemController.updateProblem)

router.get("/",problemController.getAllProblems);

router.get("/:id",problemController.getProblemById);

router.delete("/:id",AuthMiddleware,AdminMiddleware,problemController.deleteProblem);

module.exports=router;