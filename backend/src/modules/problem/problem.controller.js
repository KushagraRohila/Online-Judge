  const problemService=require("./problem.service");



class ProblemController{
    async createProblem(req,res,next){
        try{
            const result =await problemService.createProblem({...req.body,createdBy:req.user.userId});
            res.status(201).json({
                success: true,
                message: "Problem created",
                data: result});
        }   
        catch(error){
            next(error);
        }
    }

    async updateProblem(req,res,next){
        try{
            const result=await problemService.updateProblem(req.params.id,req.body);
            res.status(200).json({
                success:true,
                message:"Problem updated",
                data:result
            });
        }
        catch(error){
            next(error);
        }
    }
    async getAllProblems(req,res,next){
        try{
            const {page,limit}={page: parseInt(req.query.page) || 1, limit: parseInt(req.query.limit) || 10};
            const result =await problemService.getAllProblems(page,limit);
            return res.status(200).json({
                success:true,
                page,
                limit,
                data:result
            });
        }
        catch(error){
            next(error);
        }
    }

    async getProblemById(req,res,next){
        try{
            const problem=await problemService.getproblemById(req.params.id);
            return res.status(200).json({
                success:true,
                data:problem
            });
        }
        catch(error){
            next(error);
        }
    }

    async deleteProblem(req,res,next){
        try{
            await problemService.deleteProblem(req.params.id);
            return res.status(200).json({
                success:true,
                message:"Problem deleted"
            });
        }
        catch(error){
            next(error);
        }
    }
}

module.exports=new ProblemController();