const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const connectDB = require('./database/database');
const userRouter = require('./routes/user.routes');
const analyzeRouter = require('./routes/analysis.routes');
const insightsRouter = require('./routes/insights.routes');
const errorMiddleware = require('./middlewares/error.middleware');

const app = express();

// CORS configuration
const corsOptions = {
    origin: ['http://localhost:5173',],
    credentials: true,
};

app.use(cors(corsOptions));
// app.use(cors());

app.use(express.json());
app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));


connectDB();

// api
app.use("/api/v1/user", userRouter);
app.use("/api/v1/analyze", analyzeRouter);
app.use("/api/v1/insights", insightsRouter);


app.use(errorMiddleware);

app.listen(8000, 'localhost', () => {
    console.log("Server is running on http://localhost:8000");
});



