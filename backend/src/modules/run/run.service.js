const cppExecutor =
require("../judge/executors/cpp.executor");

const AppError =
require("../../common/errors/AppError");

const {
    RUN_MEMORY_LIMIT,
    RUN_TIME_LIMIT
}=require("../../constants/run");

class RunService {

    async runCode(data){

        if(
            !data.code||
            !data.language
        ){
            throw new AppError(
                "Code and language required",
                400
            );
        }

        if(data.language!=="CPP"){
            throw new AppError(
                "Currently only CPP supported",
                400
            );
        }

        let compiled=null;

        try{

            compiled =
                await cppExecutor.compile(
                    data.code,
                    RUN_MEMORY_LIMIT
                );

            if(!compiled.success){

                return{
                    status:compiled.type,
                    errorMessage:
                        compiled.message
                };

            }

            const result=
                await cppExecutor.run(
                    compiled.containerId,
                    data.input||"",
                    RUN_TIME_LIMIT
                );

            if(!result.success){

                return{

                    status:result.type,

                    errorMessage:
                    result.error||
                    result.message

                };

            }

            return{

                status:"COMPLETED",

                output:
                    result.output,

                executionTime:
                    result.executionTime,

                memoryUsed:
                    result.memoryUsed

            };

        }

        finally{

            if(
                compiled &&
                compiled.containerId
            ){

                await cppExecutor
                    .destroy(
                        compiled.containerId
                    )
                    .catch(()=>{});

            }

        }

    }

}

module.exports=new RunService();