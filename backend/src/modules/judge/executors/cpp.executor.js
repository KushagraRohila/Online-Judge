const sandbox =require("../docker/sandbox");
const {randomUUID}=require("crypto");
          
class CPPExecutor {

    async compile(code,limit){
        return sandbox.compile(code,limit);
    }
    async run(containerId,input,timeLimit){
        return sandbox.run(
            containerId,
            input,
            timeLimit);
    }
    async destroy(containerId){
        return sandbox.destroy(containerId);
    }

}

module.exports =
new CPPExecutor();