const prisma=require("../../infrastructure/database/prisma");


class AuthRepository{



    async findUserByEmail(email){
        return prisma.user.findUnique({
            where:{email},
            select:{id:true,username:true,email:true,passwordHash:true,role:true}
        });
    }

    async createUser(userData){
        return prisma.user.create({
            data:userData,
            select:{id:true,username:true,email:true,role:true}
        });
    }

    async findUserById(id){
        return prisma.user.findUnique({
            where:{id},
            select:{id:true,username:true,email:true,role:true}
        });
    }
}

module.exports= new AuthRepository();