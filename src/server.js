import express from "express";
import userRoutes from "./routes/user.routes.js";
import postRoutes from "./routes/post.routes.js";

const app = express();
app.use(express.json());

// Routes
app.use("/users", userRoutes);
app.use("/posts", postRoutes);


app.listen(8000, () => {
  console.log("Server chạy tại http://localhost:8000");
});
