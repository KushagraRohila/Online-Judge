const repo=require("./problem.repository");
const AppError=require("../../common/errors/AppError");


class ProblemService{
    async createProblem(data){
        if(!data.title||!data.statement||!data.difficulty){
            throw new AppError("Title,statement and difficulty are required",400);
        }
        const slug=data.title
            .toLowerCase()
            .trim()
            .replace(/\s+/g,"-")
        const existingProblem=await repo.getProblemBySlug(slug);
        if(existingProblem){
            throw new AppError(
                "Problem with same title already exists",
                400
            )
        }
        const validJudgeTypes=[
            "STANDARD",
            "SPECIAL",
            "FLOATING_POINT",
            "INTERACTIVE"
        ]
        if(data.judgeType&&!validJudgeTypes.includes(data.judgeType)){
            throw new AppError("Invalid Judgetype",400);
        }
        const problem= await repo.createProblem({
            ...data,
             slug,
             judgeType : data.judgeType||"STANDARD",
             timeLimit : data.timeLimit||1000,
             memoryLimit : data.memoryLimit||256
            });
        return problem;
    }
    
    async updateProblem(id,data){
        const problem=await repo.getProblemById(id);
        if(!problem){
            throw new AppError("Problem does not exists",400);
        }
        if(data.judgeType){
            const validJudgeTypes=[
                "STANDARD",
                "SPECIAL",
                "FLOATING_POINT",
                "INTERACTIVE"
            ]
            if(data.judgeType&&!validJudgeTypes.includes(data.judgeType)){
                throw new AppError("Invalid Judgetype",400);
            }
        }
        return repo.updateProblem(id,data);

        
    }
    async getAllProblems(page,limit){
        const problems= await repo.getAllProblems(page,limit);
        return problems;
        
    }


    async getproblemById(id){
        const problem=await repo.getProblemById(id);
        if(!problem){
            throw new AppError(
                "Problem not found",
                404
            )
        }
        return problem;
    }

    async deleteProblem(id){
        const problem=await repo.getProblemById(id);
        if(!problem){
            throw new AppError(
                "Problem not found",
                404
            )
        }
        return repo.deleteProblem(id);

    }
}

module.exports=new ProblemService();