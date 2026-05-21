import express from "express";
import cors from "cors";
import morgan from "morgan";
import helmet from "helmet";
import authRouter from "./routes/auth.routes.js";
import userRouter from "./routes/user.routes.js";
import postRouter from "./routes/post.routes.js";
import chatRouter from "./routes/chat.routes.js";
import authMiddleware from "./middleware/auth.middleware.js";
import { errorHandler } from "./middleware/error.middleware.js";
const app = express();
app.use(cors());
// Helmet is a security middleware for Express that helps secure your application by setting various HTTP headers.
app.use(helmet());
// Every time a client (like a web browser or Postman) makes a request to
//  your API, Morgan intercepts it and prints a concise, one-line summary of that request to your console.
// app.use(morgan("dev"));
app.use(morgan('[:date[iso]] ":method :url" :status - :response-time ms'));
// app.use(morgan(':remote-addr - :remote-user [:date[clf]] ":method :url HTTP/:http-version" :status :res[content-length] ":referrer" ":user-agent"'));

app.use(express.json());
// app.use(errorHandler);

app.use("/api/v1/auth", authRouter);
app.use("/api/v1/users", userRouter);
app.use("/api/v1/posts", postRouter);
app.use("/api/v1/chat", chatRouter);
app.use("/api/v1/test", authMiddleware, (req, res) => {
  console.log("🚀 ~ app.js:16 ~ req:", req);
  res.status(200).json({ message: "Protected route works" });
});

app.get("/api/v1/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

export default app;
