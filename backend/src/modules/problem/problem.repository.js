const prisma =require("../../infrastructure/database/prisma");



class ProblemRepository{

    async createProblem(data){
        return prisma.problem.create({
            data
        })
    }


    async updateProblem(id,data){
        return prisma.problem.update({
            where:{id},
            data
        });
    }


    async getAllProblems(page,limit){
        const skip=(page-1)*limit
        return prisma.problem.findMany({
            where:{isDeleted:false},
            skip:skip,
            take:limit,
            orderBy:{createdAt:"desc"}
        });
    }


    async getProblemById(id){
        return prisma.problem.findFirst({
            where:{id,
                isDeleted:false
            }
        })
    }

    async getProblemBySlug(slug){
        return prisma.problem.findFirst({
            where:{slug,
            isDeleted:false}
        });
    }
    

    async deleteProblem(id){
        return prisma.problem.update({
            where:{id},
            data:{isDeleted:true}
        });
    }
}

module.exports= new ProblemRepository();