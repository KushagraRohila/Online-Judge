const { exec } = require("child_process");
const util = require("util");
const path = require("path");
const logger = require("../../../common/logger");


const execPromise = util.promisify(exec);

const IMAGE_NAME = "oj-cpp-sandbox";

async function ensureSandboxImage() {

    try {

        await execPromise(
            `docker image inspect ${IMAGE_NAME}`
        );

        logger.info(
            "Sandbox image already exists."
        );

        return;

    }
    catch (_) {

        logger.info(
            "Sandbox image not found. Building..."
        );

    }

    const dockerPath =
        path.join(__dirname);

    await execPromise(
        `docker build -t ${IMAGE_NAME} "${dockerPath}"`
    );

    logger.info(
        "Sandbox image built successfully."
    );

}

module.exports = {
    ensureSandboxImage
};