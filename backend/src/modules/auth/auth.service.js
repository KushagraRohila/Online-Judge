const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const repo=require("./auth.repository");
const AppError=require("../../common/errors/AppError");

class AuthService{
    async register(username , email, password){
        if(!username?.trim()||!email?.trim()||!password?.trim()){
            throw new AppError("Username, Email and Password are required",400);
        }
        const existingUser=await repo.findUserByEmail(email);
        if(existingUser){
            throw new AppError("User already exists",409);
        }

        const passwordHash=await bcrypt.hash(password,10);

        const user=await repo.createUser({
            username,
            email,
            passwordHash
        });

        const token=jwt.sign(
            {userId:user.id,role:user.role},
            process.env.JWT_SECRET,
            {expiresIn:"1h"}
        );

        return {token,user};
    }

    async login(email,password){
        const user=await repo.findUserByEmail(email);

        if(!user){
            throw new AppError("Invalid credentials",401);
        }

        const match=await bcrypt.compare(password,user.passwordHash);

        if(!match){
            throw new AppError("Password do not match",401);
        }

        const token=jwt.sign(
            {userId:user.id,role:user.role},
            process.env.JWT_SECRET,
            {expiresIn:"1h"}
        );

        return {token,user};
    }

    async getUserById(userId){
        const user=await repo.findUserById(userId);
        return user;
    }
}
module.exports= new AuthService();