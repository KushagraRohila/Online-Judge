const service = require("./submissions.service");


function getPagination(query){
return {
    page: Math.max(1, Number(query.page) || 1),
    limit: Math.min(
        100,
        Math.max(1, Number(query.limit) || 10)
    )
};
}
class SubmissionController {
    async createSubmission(req, res, next) {
        try {
            const submission = await service.createSubmission({ problemId: req.params.problemId, userId: req.user.userId, ...req.body });
            return res.status(201).json({
                success: true,
                message: "Submission created.",
                data: submission
            });
        }
        catch (error) {
            next(error);
        }
    }
    async getSubmissionsByUser(req, res, next) {
        try {
            const {page,limit}=getPagination(req.query);
            const submissions = await service.getSubmissionsByUser(req.user.userId, page, limit);
            return res.status(200).json({
                success: true,
                data: submissions
            });
        }
        catch (error) {
            next(error)
        }
    }
    async getSubmissionById(req, res, next) {
        try {
            const submission = await service.getSubmissionById(req.params.id,{userId:req.user.userId,role:req.user.role});
            
            return res.status(200).json({
                success: true,
                data: submission
            });
            
            
        }
        catch (error) {
            next(error);
        }
    }
    async getSubmissionsByProblemId(req, res, next) {
        try {
            const {page,limit}=getPagination(req.query);
            const submissions = await service.getSubmissionsByProblem(req.params.problemId, page, limit);
            return res.status(200).json({
                success: true,
                data: submissions
            });
        }
        catch (error) {
            next(error);
        }
    }
    async getSubmissionsByUserAndProblem(req, res, next) {
        try {
            const {page,limit}=getPagination(req.query);
            const submissions = await service.getSubmissionsByUserAndProblem(req.user.userId, req.params.problemId, page, limit);
            return res.status(200).json({
                success: true,
                data: submissions
            });
        }
        catch (error) {
            next(error);
        }
    }
    async getLatestSubmission(req, res, next) {
    try {
        const submission = await service.getLatestSubmission(
            req.user.userId,
            req.params.problemId
        );

        return res.status(200).json({
            success: true,
            data: submission
        });

    } catch (e) {
        next(e);
    }
}

}

module.exports = new SubmissionController();