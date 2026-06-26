const submissionRepo =require("../modules/submissions/submissions.repository");
const producer =require("../infrastructure/rabbitmq/producer");
const logger=require("../common/logger")

const {SUBMISSION_QUEUE}=require("../constants/queue");


async function recoverSubmissions(){

    const cutoff =
        new Date(
            Date.now() - 5 * 60 * 1000
        );

    const staleSubmissions =
        await submissionRepo
            .getStaleRunningSubmissions(
                cutoff
            );

    for(const submission of staleSubmissions){

        logger.info(
            `Recovering ${submission.id}`
        );

        await submissionRepo.updateSubmission(
            submission.id,
            {
                status:"PENDING"
            }
        );

        await producer.publish(
            SUBMISSION_QUEUE,{
                submissionId:submission.id,
                problemId:submission.problemId,
                userId:submission.userId,
                language:submission.language
            }
        );
    }
}

function startRecoveryJob(){

    setInterval(
        recoverSubmissions,
        60 * 1000
    );

    logger.info(
        "Submission recovery started"
    );
}

module.exports = {
    startRecoveryJob
};