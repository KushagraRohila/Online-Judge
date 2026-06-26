const { spawn } = require("child_process");
const { exec } = require("child_process");
const util = require("util");
const logger = require("../../../common/logger");


const execPromise = util.promisify(exec);

class Sandbox {
    copyFileToContainer(containerId,code) {
        return new Promise((resolve, reject) => {
            let stderr="";
            const child = spawn("docker",
                [
                    "exec",
                    "-i",
                    containerId,
                    "bash",
                    "-c",
                    "cat > /workspace/solution.cpp"
                ]);
                child.stderr.on("data", data => {
            stderr += data.toString();
        });
            child.stdin.write(code);
            child.stdin.end();

            child.on("error",reject);

            child.on("close",code => {
                console.log("COPY EXIT:", code);
            console.log("COPY STDERR:", stderr);
                    if (code === 0) {
                        resolve();
                    } 
                    else {
                        reject(new Error("Failed to copy source code"));
                        }
                    }
                );
            }
        );
    }
    async compile(code,memoryLimit) {

        let containerId;

        try {
            const limit=memoryLimit ?? 256;
            const { stdout } =
                await execPromise(`docker run  --network none --cpus=1 --pids-limit 64 -dit --memory=${limit}m  --memory-swap=${limit}m --cap-drop=ALL --security-opt=no-new-privileges  --ulimit nofile=64:64 --ulimit core=0 --init oj-cpp-sandbox`);

            containerId =stdout.trim();

            await this.copyFileToContainer(containerId,code);

            await execPromise(
                `docker exec ${containerId} bash -c "cd /workspace && g++ solution.cpp -O2 -std=c++20 -o solution"`
                );
                

            return {
                success: true,
                containerId
            };

        } 
        catch (err) {
            console.log("COMPILE ERROR:", err);

    if (containerId) {
        await execPromise(
            `docker logs ${containerId}`
        ).catch(() => {});
    }
            if (containerId) {
                await execPromise(
                    `docker rm -f ${containerId}`
                ).catch(() => {});
                }

        return {
            success: false,
            type: "COMPILATION_ERROR",
            message:
                err.stderr ||
                err.message
            };
        }
    }


async run(
    containerId,
    input,
    timeLimit
) {
    return new Promise((resolve) => {

        const startTime = process.hrtime.bigint();

        const child = spawn(
            "docker",
                [
                "exec",
                "-i",
                containerId,
                "bash",
                "-c",
                'cd /workspace && /usr/bin/time -f "%M" ./solution'
            ]
        );
        let stdout = "";
        let stderr = "";
        let timedOut = false;

        const timer = setTimeout(() => {

            timedOut = true;

            child.kill("SIGKILL");


        }, timeLimit || 2000);

        child.stdout.on("data", data => {
            stdout += data.toString();
        });

        child.stderr.on("data", data => {
            stderr += data.toString();
        });

        child.on("error", error => {
            
            clearTimeout(timer);
            
            
            resolve({
                success: false,
                type: "RUNTIME_ERROR",
                message:error
            });
            
        });
        
        child.on("close", async exitCode => {
            logger.info("EXIT CODE:", exitCode);
            logger.info("STDERR:", stderr);
            logger.info("STDOUT:", stdout);
            logger.info("TIMED OUT:", timedOut);

            clearTimeout(timer);
            const stderrLines =
            stderr.trim().split("\n");

            const memoryUsed =
            parseInt(stderrLines.at(-1),10)||0;

            if (exitCode === 137||stderr.toLowerCase().includes("killed")) {
                resolve ({
                success:false,
                type:"MEMORY_LIMIT_EXCEEDED"
                });
                return;
            }

            if (timedOut) {

                resolve({
                    success: false,
                    type: "TIME_LIMIT_EXCEEDED"
                });

                return;
            }

            const executionTime =
                Number(
                    process.hrtime.bigint() - startTime
                ) / 1_000_000;

            if (exitCode !== 0) {

                resolve({
                    success: false,
                    type: "RUNTIME_ERROR",
                    error: stderr
                });

                return;
            }

            resolve({
                success: true,
                output: stdout,
                executionTime,
                memoryUsed
                });

        });

        child.stdin.write(input);
        child.stdin.end();

    });
}

    async destroy(containerId) {
        if(!containerId){return;}
        await execPromise(
        `docker rm -f ${containerId}`
        );}

}

module.exports = new Sandbox();