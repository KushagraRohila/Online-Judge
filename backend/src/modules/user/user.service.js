const submissionRepo = require("../submissions/submissions.repository");

class UserService {

    async getUserStats(userId) {

        const [
            groupedStats,
            totalSubmissions,
            solvedProblems
        ] = await Promise.all([
            submissionRepo.getSubmissionStatistics(userId),
            submissionRepo.getTotalSubmissionCount(userId),
            submissionRepo.getSolvedProblemCount(userId)
        ]);

        const stats = {
            totalSubmissions,
            accepted: 0,
            wrongAnswer: 0,
            runtimeError: 0,
            compilationError: 0,
            timeLimitExceeded: 0,
            memoryLimitExceeded: 0,
            solvedProblems,
            acceptanceRate: 0
        };

        for (const row of groupedStats) {

            const count = row._count.status;

            switch (row.status) {

                case "ACCEPTED":
                    stats.accepted = count;
                    break;

                case "WRONG_ANSWER":
                    stats.wrongAnswer = count;
                    break;

                case "RUNTIME_ERROR":
                    stats.runtimeError = count;
                    break;

                case "COMPILATION_ERROR":
                    stats.compilationError = count;
                    break;

                case "TIME_LIMIT_EXCEEDED":
                    stats.timeLimitExceeded = count;
                    break;

                case "MEMORY_LIMIT_EXCEEDED":
                    stats.memoryLimitExceeded = count;
                    break;
            }

        }

        stats.acceptanceRate =
            totalSubmissions === 0
                ? 0
                : Number(
                    (
                        stats.accepted /
                        totalSubmissions *
                        100
                    ).toFixed(2)
                );

        return stats;

    }

    async getSolvedProblems(userId) {
        return submissionRepo.getSolvedProblems(userId);
    }

}

module.exports = new UserService();