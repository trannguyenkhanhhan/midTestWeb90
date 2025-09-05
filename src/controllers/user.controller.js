import fs from "fs";
import path from "path";
import jwt from "jsonwebtoken";
import { createResponse } from "../common/config/response.config.js";

const dbPath = path.join(process.cwd(), "db.json");

const readDB = () => {
  try {
    if (!fs.existsSync(dbPath)) {
      const defaultData = { users: [], posts: [] };
      fs.writeFileSync(dbPath, JSON.stringify(defaultData, null, 2));
      return defaultData;
    }
    const data = fs.readFileSync(dbPath, "utf8");
    const parsedData = JSON.parse(data);
    if (!parsedData.users || !parsedData.posts) {
      throw new Error("Cấu trúc db.json không hợp lệ!");
    }
    return parsedData;
  } catch (error) {
    throw new Error(`Lỗi khi đọc cơ sở dữ liệu: ${error.message}`);
  }
};

const writeDB = (data) => {
  try {
    fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
  } catch (error) {
    throw new Error(`Lỗi khi ghi cơ sở dữ liệu: ${error.message}`);
  }
};

const JWT_SECRET = process.env.JWT_SECRET || "mindx_secret_key"; 

// Đăng ký
export const registerUser = (req, res) => {
  try {
    const { username, email, password } = req.body;
    const db = readDB();

    if (!username || !email || !password) {
      return createResponse(res, 400, "Thiếu thông tin đăng ký!");
    }


    if (password.length < 6) {
      return createResponse(res, 400, "Mật khẩu phải có ít nhất 6 ký tự!");
    }

    if (username.length < 3 || username.length > 20) {
      return createResponse(res, 400, "Username phải có từ 3 đến 20 ký tự!");
    }

    if (db.users.find((u) => u.username === username)) {
      return createResponse(res, 400, "Username đã tồn tại!");
    }

    if (db.users.find((u) => u.email === email)) {
      return createResponse(res, 400, "Email đã tồn tại!");
    }

    const newUser = {
      id: Date.now().toString(),
      username,
      email,
      password,
      createdAt: new Date().toISOString(),
    };

    db.users.push(newUser);
    writeDB(db);

    return createResponse(res, 201, "Đăng ký thành công!", { id: newUser.id, username, email });
  } catch (error) {
    return createResponse(res, 500, error.message || "Lỗi server!");
  }
};

// Đăng nhập 
export const loginUser = (req, res) => {
  try {
    const { email, password } = req.body;
    const db = readDB();

    if (!email || !password) {
      return createResponse(res, 400, "Thiếu email hoặc mật khẩu!");
    }

    const user = db.users.find(
      (u) => u.email === email && u.password === password 
    );

    if (!user) {
      return createResponse(res, 401, "Sai email hoặc mật khẩu!");
    }

    const token = jwt.sign(
      { userId: user.id, email: user.email },
      JWT_SECRET,
      { expiresIn: "1h" }
    );

    return createResponse(res, 200, "Đăng nhập thành công!", { token, user: { id: user.id, username: user.username, email: user.email } });
  } catch (error) {
    return createResponse(res, 500, error.message || "Lỗi server!");
  }
};