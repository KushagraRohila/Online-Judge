const submissionRepo = require("../submissions/submissions.repository");
const problemRepo = require("../problem/problem.repository");
const testcaseRepo = require("../testcases/testcases.repository");
const cppExecutor = require("./executors/cpp.executor");
const logger=require("../../common/logger");


class JudgeService {

    async processSubmission(submissionId) {
        const claimed =
            await submissionRepo.claimSubmission(
                submissionId
            );

        if (claimed.count === 0) {
            logger.info(
                "Already being processed"
            );
            return;
        }

        const submission = await submissionRepo.getSubmissionById(submissionId);
        const problem = await problemRepo.getProblemById(submission.problemId);
        const testCases = await testcaseRepo.getTestCasesByProblem(problem.id);
        try {
            if (!submission) {
                throw new Error("Submission not found");
            }
            logger.info("Submission Found");

            await submissionRepo.updateSubmission(
                submission.id,
                { status: "RUNNING" }
            );


            if (!problem) {
                throw new Error("Problem not found");
            }

            logger.info("Problem found:", problem.title);


            logger.info(
                `Test Cases Found: ${testCases.length}`
            );
        }
        catch (e) {
            if(submission){
            await submissionRepo.updateSubmission(
                submission.id,
                {
                    status: "RUNTIME_ERROR",
                    errorMessage: e.message
                }
            );}

            throw e;
        }







        let compiled = null;
        try {
            compiled =
                await cppExecutor.compile(
                    submission.code,
                    problem.memoryLimit
                );
            logger.info(compiled);
            if (!compiled.success) {
                await submissionRepo.updateSubmission(
                    submission.id, {
                    status: compiled.type,
                    errorMessage: compiled.message

                });
                return
            }
            let maxExecutionTime = 0;
            let maxMemoryUsed = 0;
            let passedTestCase = 0;
            for (const testCase of testCases) {
                const result =
                    await cppExecutor.run(
                        compiled.containerId,
                        testCase.input,
                        problem.timeLimit
                    );
                if (!result.success) {
                    await submissionRepo.updateSubmission(
                        submission.id, {
                        status: result.type,
                        passedTestCases: passedTestCase,
                        failedTestCaseId: testCase.id,
                        errorMessage: result.error || result.message || null
                    });
                    return;
                }
                maxExecutionTime = Math.max(maxExecutionTime, result.executionTime);
                maxMemoryUsed = Math.max(maxMemoryUsed, result.memoryUsed);
                const expected =
                    testCase.output.trim();

                const actual =
                    (result.output || "").trim();

                if (actual !== expected) {

                    await submissionRepo.updateSubmission(
                        submission.id,
                        {
                            status: "WRONG_ANSWER",
                            passedTestCases: passedTestCase,
                            failedTestCaseId: testCase.id
                        }
                    );

                    return;
                }
                passedTestCase++;
            }
            logger.info("passed:", passedTestCase);
            await submissionRepo.updateSubmission(
                submission.id,
                {
                    status: "ACCEPTED",
                    executionTime: Math.ceil(maxExecutionTime),
                    memoryUsed: Math.ceil(maxMemoryUsed),
                    passedTestCases: testCases.length,
                    errorMessage: null

                }
            );

        }

        finally {
            if (compiled?.containerId) {
                // logger.info(1);
                await cppExecutor
                    .destroy(compiled.containerId)
                    .catch(() => { });

            }
        }

    }
}

module.exports = new JudgeService();