const service = require("./run.service");

class RunController {

    async runCode(req,res,next){

        try{

            const result =
                await service.runCode(req.body);

            return res.status(200).json({
                success:true,
                data:result
            });

        }
        catch(e){
            next(e);
        }

    }

}

module.exports=new RunController();