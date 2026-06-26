const prisma = require("../../infrastructure/database/prisma");

class SubmissionRepository {

    async createSubmission(data) {
        return prisma.submission.create({
            data
        });
    }

    async getSubmissionById(id) {
        return prisma.submission.findUnique({
            where: { id }
        });
    }

    async getSubmissionsByUser(userId, page, limit) {
        return prisma.submission.findMany({
            where: { userId },
            skip: (page - 1) * limit,
            take: limit,
            orderBy: {
                createdAt: "desc"
            }
        });
    }

    async getSubmissionsByProblem(problemId, page, limit) {
        return prisma.submission.findMany({
            where: { problemId },
            skip: (page - 1) * limit,
            take: limit,
            orderBy: {
                createdAt: "desc"
            }
        });
    }

    async getSubmissionsByUserAndProblem(
        userId,
        problemId,
        page,
        limit
    ) {
        return prisma.submission.findMany({
            where: {
                userId,
                problemId
            },
            skip: (page - 1) * limit,
            take: limit,
            orderBy: {
                createdAt: "desc"
            }
        });
    }

    async claimSubmission(id) {
        return prisma.submission.updateMany({
            where: {
                id,
                status: "PENDING"
            },
            data: {
                status: "RUNNING"
            }
        });
    }

    async getStaleRunningSubmissions(cutoffTime) {
        return prisma.submission.findMany({
            where: {
                status: "RUNNING",
                updatedAt: {
                    lt: cutoffTime
                }
            }
        });
    }

    async updateSubmission(id, data) {
        return prisma.submission.update({
            where: { id },
            data
        });
    }

    // -----------------------------
    // USER STATS
    // -----------------------------

    async getSubmissionStatistics(userId) {
        return prisma.submission.groupBy({
            by: ["status"],
            where: {
                userId
            },
            _count: {
                status: true
            }
        });
    }

    async getTotalSubmissionCount(userId) {
        return prisma.submission.count({
            where: {
                userId
            }
        });
    }

    async getSolvedProblemCount(userId) {
        const solved = await prisma.submission.findMany({
            where: {
                userId,
                status: "ACCEPTED"
            },
            distinct: ["problemId"],
            select: {
                problemId: true
            }
        });

        return solved.length;
    }

    async getSolvedProblems(userId) {
        const solved = await prisma.submission.findMany({
            where: {
                userId,
                status: "ACCEPTED"
            },
            distinct: ["problemId"],
            select: {
                problem: {
                    select: {
                        id: true,
                        title: true,
                        slug: true,
                        difficulty: true
                    }
                }
            }
        });

        return solved.map(x => x.problem);
    }

    // -----------------------------
    // SUBMISSION
    // -----------------------------

    async getLatestSubmission(userId, problemId) {
        return prisma.submission.findFirst({
            where: {
                userId,
                problemId
            },
            orderBy: {
                createdAt: "desc"
            }
        });
    }


}

module.exports = new SubmissionRepository();