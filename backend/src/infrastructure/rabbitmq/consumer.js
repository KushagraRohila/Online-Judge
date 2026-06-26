const {getChannel}=require("./connection")
const {SUBMISSION_QUEUE}=require("../../constants/queue")
const logger=require("../../common/logger");


async function startConsumer(handler){
    const channel=getChannel();
    await channel.assertQueue(SUBMISSION_QUEUE,{durable:true});
    channel.prefetch(1);
    logger.info("Consumer started");

    channel.consume(
        SUBMISSION_QUEUE,
        async(message)=>{
            if(!message)return;
            try{
                
                const data = JSON.parse(message.content.toString());
                
                await handler(data);
                channel.ack(message);
            }
            catch(error){
                logger.error(error);
                channel.nack(
                    message,false,false
                );
            }
        }
    )
}
module.exports={startConsumer};