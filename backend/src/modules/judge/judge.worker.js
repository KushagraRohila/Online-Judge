const {connectRabbitMQ}=require("../../infrastructure/rabbitmq/connection");
const {startConsumer}=require("../../infrastructure/rabbitmq/consumer");
const logger=require("../../common/logger");


const judgeService=require("./judge.service");

async function processSubmission(data){
    logger.info("Processing submission:",data);
    await judgeService.processSubmission(data.submissionId);

}
async function start(){
    await connectRabbitMQ();
    await startConsumer(
        processSubmission
    );
}
start();
