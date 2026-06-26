const app = require("./app");
const { connectRabbitMQ } = require("./infrastructure/rabbitmq/connection");
const { startRecoveryJob } = require("./jobs/submissionRecovery");
const { ensureSandboxImage } = require("./modules/judge/docker/imageBuilder");

const PORT = process.env.PORT || 3000;


async function startServer() {
    try {
        await ensureSandboxImage();
        await connectRabbitMQ();
        startRecoveryJob();

        app.listen(PORT, () => {
            console.log(`Server running on ${PORT}`);
        });
    }
    catch (err) {

        console.error(
            "Server startup failed:",
            err
        );

        process.exit(1);

    }
}
startServer();