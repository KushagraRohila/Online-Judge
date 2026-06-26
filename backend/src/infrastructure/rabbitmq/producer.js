const {getChannel}=require("./connection");
const logger=require("../../common/logger");



async function publish(queue,message){
    const channel = getChannel();

    if(!channel){
        throw new Error("RabbitMQ channel not initialized.",500);
    }
    await channel.assertQueue(queue,{durable:true});

    channel.sendToQueue(queue,Buffer.from(JSON.stringify(message)),{persistent:true});

    logger.info(`Message sent to ${queue}`);
}
module.exports={publish};