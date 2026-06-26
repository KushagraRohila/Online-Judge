const prisma =require("../../infrastructure/database/prisma");


class TestCaseRepository{


    async createTestCase(data){
        return prisma.testCase.create({data});
    }

    async getTestCasesByProblem(problemId){
        return prisma.testCase.findMany({
            where:{problemId}
        });
    }


    async getTestCaseById(id){
        return prisma.testCase.findUnique({
            where:{id}
        });
    }

    async getSamples(problemId){
        return prisma.testCase.findMany({
            where:{problemId,
                isHidden:false
            }
        });
    }

    async deleteTestCase(id){
        return prisma.testCase.delete({
            where:{id}
        });
    }
}

module.exports=new TestCaseRepository();