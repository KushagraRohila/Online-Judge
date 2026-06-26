const amqp=require("amqplib");


let channel;



async function connectRabbitMQ(){
    try{
        if (!process.env.RABBITMQ_URL) {
            throw new Error("RABBITMQ_URL is missing");
        }
        const connection=await amqp.connect(process.env.RABBITMQ_URL);
        channel=await connection.createChannel();
        console.log("RabbitMQ connected");
    }
    catch(error){
        console.log("RabbitMQ Connection failed.")
        throw error;
    }
}

function getChannel(){
    return channel;
}

module.exports={connectRabbitMQ,getChannel};