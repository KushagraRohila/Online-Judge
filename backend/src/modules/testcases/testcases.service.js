const repo=require("./testcases.repository")
const problemRepo=require("../problem/problem.repository")
const AppError=require("../../common/errors/AppError")


class TestCaseService{



    async createTestCase(problemId,data){
        const exists=await problemRepo.getProblemById(problemId);
        if(!exists){
            throw new AppError("Problem does not exists",404);
        }
        if(!data.input||!data.output){
            throw new AppError("Input and Output are required.",400)
        }
        
        return repo.createTestCase({...data,problemId});
    }
    

    async getSamples(problemId){
        const exist=await problemRepo.getProblemById(problemId);
        if(!exist){
            throw new AppError("Problem does not exists.",404)
        }
        return repo.getSamples(problemId);
    }
    async getTestCasesByProblem(problemId){
        const exists=await problemRepo.getProblemById(problemId);
        if(!exists){
            throw new AppError("Problem does not exists",404);
        }
        return repo.getTestCasesByProblem(problemId);
    }

    async getTestCaseById(id){
        const test=await repo.getTestCaseById(id);
        if(!test){
            throw new AppError("TestCase does not exist",404);
        }
        return test ;
        }

    async deleteTestCaseById(id){
        const exists=await repo.getTestCaseById(id);
        if(!exists){
            throw new AppError("TestCase does not exist",404);
        }
        return repo.deleteTestCase(id);
    }
}

module.exports=new TestCaseService();