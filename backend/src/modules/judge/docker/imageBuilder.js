const { exec } = require("child_process");
const util = require("util");
const path = require("path");

const execPromise = util.promisify(exec);

const IMAGE_NAME = "oj-cpp-sandbox";

async function ensureSandboxImage() {

    try {

        await execPromise(
            `docker image inspect ${IMAGE_NAME}`
        );

        console.log(
            "Sandbox image already exists."
        );

        return;

    }
    catch (_) {

        console.log(
            "Sandbox image not found. Building..."
        );

    }

    const dockerPath =
        path.join(__dirname);

    await execPromise(
        `docker build -t ${IMAGE_NAME} "${dockerPath}"`
    );

    console.log(
        "Sandbox image built successfully."
    );

}

module.exports = {
    ensureSandboxImage
};