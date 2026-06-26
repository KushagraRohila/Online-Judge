const amqp=require("amqplib");
const logger=require("../../common/logger");


let channel;



async function connectRabbitMQ(){
    try{
        if (!process.env.RABBITMQ_URL) {
            throw new Error("RABBITMQ_URL is missing");
        }
        const connection=await amqp.connect(process.env.RABBITMQ_URL);
        channel=await connection.createChannel();
        logger.info("RabbitMQ connected");
    }
    catch(error){
        logger.info("RabbitMQ Connection failed.")
        throw error;
    }
}

function getChannel(){
    return channel;
}

module.exports={connectRabbitMQ,getChannel};