const service=require("./testcases.service")


class TestCaseController{
    async createTestCase(req,res,next){
        try{
            const testcase=await service.createTestCase(req.params.problemId,req.body);
            return res.status(201).json({
                success:true,
                data:testcase
            });
        }
        catch(error){
            next(error);
        }
    }

    async getSamples(req,res,next){
        try{
            const testcases=await service.getSamples(req.params.problemId);
            return res.status(200).json({
                success:true,
                data:testcases
            });
        }
        catch(error){
            next(error);
        }
    }
    async getTestCases(req,res,next){
        try{
            const testcases=await service.getTestCasesByProblem(req.params.problemId);
            return res.status(200).json({
                success:true,
                data:testcases
            });
        }
        catch(error){
            next(error);
        }
    }
    async getTestCaseById(req,res,next){
        try{
            const testcase=await service.getTestCaseById(req.params.id);
            return res.status(200).json({
                success:true,
                data:testcase
            });
        }
        catch(error){
            next(error);
        }
    }
    async deleteTestCase(req,res,next){
        try{
            await service.deleteTestCaseById(req.params.id);
            return res.status(200).json({
                success:true,
                message:"TestCase deleted"
            });
        }
        catch(error){
            next(error);
        }
    }
}

module.exports=new TestCaseController();