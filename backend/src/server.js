const app = require("./app");
const { connectRabbitMQ } = require("./infrastructure/rabbitmq/connection");
const { startRecoveryJob } = require("./jobs/submissionRecovery");
const { ensureSandboxImage } = require("./modules/judge/docker/imageBuilder");
const logger=require("./common/logger")

const PORT = process.env.PORT || 3000;


async function startServer() {
    try {
        await ensureSandboxImage();
        await connectRabbitMQ();
        startRecoveryJob();

        app.listen(PORT, () => {
            logger.info(`Server running on ${PORT}`);
        });
    }
    catch (err) {

        logger.error(
            "Server startup failed:",
            err
        );

        process.exit(1);

    }
}
startServer();