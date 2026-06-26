const AppError = require("../../common/errors/AppError");
const problemRepo = require("../problem/problem.repository");
const repo=require("./submissions.repository");
const {publish}=require("../../infrastructure/rabbitmq/producer");
const {SUBMISSION_QUEUE}=require("../../constants/queue");
const languages=["CPP","JAVA","PYTHON"]
// const validStatuses = [
//     "PENDING",
//     "RUNNING",
//     "ACCEPTED",
//     "WRONG_ANSWER",
//     "TIME_LIMIT_EXCEEDED",
//     "MEMORY_LIMIT_EXCEEDED",
//     "RUNTIME_ERROR",
//     "COMPILATION_ERROR"
// ];


class SubmissionService{
     async createSubmission(data){
        if(!data.userId||!data.problemId||!data.code||typeof data.code !== "string"||data.code.trim()===""){
            throw new AppError("Invalid request",400);
        }
        const problem=await problemRepo.getProblemById(data.problemId);
        if(!problem){
            throw new AppError("Problem does not exist",404);
        }

        if(!data.language||!languages.includes(data.language)){
            throw new AppError("Invalid language.",400);
        }
        const submission=await repo.createSubmission({...data,status:"PENDING"});
        await publish(
            SUBMISSION_QUEUE,{
                submissionId:submission.id,
                problemId:submission.problemId,
                userId:submission.userId,
                language:submission.language
            }
        );
        return submission;
        
     }


     async getSubmissionById(id,requester){
        const submission= await repo.getSubmissionById(id);
        if(!submission){
            throw new AppError("Submission does not exist.",404)
        }
        if(submission.userId===requester.userId||requester.role==="ADMIN"){
        return submission;}
        throw new AppError("Unauthorized Access",403);
     }


     async getSubmissionsByUser(userId,page,limit){
        return repo.getSubmissionsByUser(userId,page,limit);
     }


     async getSubmissionsByProblem(problemId,page,limit){
        return repo.getSubmissionsByProblem(problemId,page,limit);
     }


     async getSubmissionsByUserAndProblem(userId,problemId,page,limit){
        return repo.getSubmissionsByUserAndProblem(userId,problemId,page,limit);
     }

     async getLatestSubmission(userId, problemId) {
        const problem = await problemRepo.getProblemById(problemId);

        if (!problem) {
            throw new AppError("Problem not found", 404);
        }

        return repo.getLatestSubmission(userId, problemId);
    }
    //  async updateSubmission(id,data){
    //     const submission=await repo.getSubmissionById(id);
    //     if(!submission){
    //         throw new AppError("Submission does not exist",404);
    //     }
    //     const allowedFields=[
    //         "status",
    //         "executionTime",
    //         "memoryUsed",
    //         "passedTestCases",
    //         "failedTestCaseId",
    //         "errorMessage"
    //     ]
    //     const invalidFields=Object.keys(data).filter(key=>!allowedFields.includes(key));
    //     if(invalidFields.length>0){
    //         throw new AppError("Invalid Fields",400);
    //     }
    //     if(data.status&&!validStatuses.includes(data.status)){
    //         throw new AppError("Status is not valid.",400);
    //     }
    //     if(data.executionTime!==undefined&&data.executionTime<0){
    //         throw new AppError("Execution time cannot be negative.",400);
    //     }
    //     if(data.memoryUsed!==undefined&&data.memoryUsed<0){
    //         throw new AppError("Memory usage cannot be negative.",400);
    //     }

    //     return repo.updateSubmission(id,data);
    //  }

}



module.exports=new SubmissionService();