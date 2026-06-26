const service = require("./user.service");

class UserController {

    async getStats(req, res, next) {
        try {

            const stats = await service.getUserStats(
                req.user.userId
            );

            return res.status(200).json({
                success: true,
                data: stats
            });

        } catch (error) {
            next(error);
        }
    }

    async getSolvedProblems(req, res, next) {
        try {

            const solvedProblems =
                await service.getSolvedProblems(
                    req.user.userId
                );

            return res.status(200).json({
                success: true,
                data: solvedProblems
            });

        } catch (error) {
            next(error);
        }
    }

}

module.exports = new UserController();