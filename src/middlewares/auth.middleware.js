import jwt from "jsonwebtoken";
import { createResponse } from "../common/config/response.config.js";

const JWT_SECRET = process.env.JWT_SECRET || "mindx_secret_key";

const authMiddleware = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return createResponse(res, 401, "Token không tồn tại!");
  }

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      return createResponse(res, 403, "Token không hợp lệ!");
    }

    req.user = decoded;
    next();
  });
};

export default authMiddleware;