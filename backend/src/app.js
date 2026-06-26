const express = require("express");
const app = express();
const prisma = require("./infrastructure/database/prisma");
const authRoutes = require("./modules/auth/auth.routes");
const problemRoutes = require("./modules/problem/problem.route");
const testCaseRoutes = require("./modules/testcases/testcases.routes")
const submissionRoutes=require("./modules/submissions/submissions.routes")
const userRoutes = require("./modules/user/user.routes");
const runRoutes =require("./modules/run/run.routes");
const requestLogger=require("./common/middlewares/requestLogger.middleware")



const errorHandler=require("./common/middlewares/error.middleware");
const notFound=require("./common/middlewares/notfound.middleware");


app.use(express.json());
app.use(requestLogger)

app.use((req, res, next) => {
    res.header("Access-Control-Allow-Origin", req.headers.origin || "*");
    res.header("Access-Control-Allow-Methods", "GET,POST,PUT,PATCH,DELETE,OPTIONS");
    res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept, Authorization");

    if (req.method === "OPTIONS") {
        return res.sendStatus(204);
    }

    next();
});



app.get("/health", async(req, res) => {
    try
    {
        await prisma.$queryRaw`SELECT 1`;
        res.json({
            status:"up",
            database:"connected"
        })
    }
    catch(error){
        res.status(500).json({
            status:"down"
        })
    }
});

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/users", userRoutes);
app.use("/api/v1/problems", problemRoutes);
app.use("/api/v1/testcases", testCaseRoutes);
app.use("/api/v1/executions/run",runRoutes);
app.use("/api/v1/submissions",submissionRoutes);
app.use(notFound);
app.use(errorHandler);


module.exports = app;