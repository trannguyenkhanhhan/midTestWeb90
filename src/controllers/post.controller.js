import fs from "fs";
import path from "path";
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


export const createPost = (req, res) => {
  try {
    const { userId, content } = req.body;
    const db = readDB();

    if (!userId || !content) {
      return createResponse(res, 400, "Thiếu userId hoặc nội dung bài viết!");
    }


    const newPost = {
      id: Date.now().toString(),
      userId,
      content,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    db.posts.push(newPost);
    writeDB(db);

    return createResponse(res, 201, "Tạo bài viết thành công!", newPost);
  } catch (error) {
    return createResponse(res, 500, error.message || "Lỗi server!");
  }
};

// Cập nhật bài viết
export const updatePost = (req, res) => {
  try {
    const { id } = req.params;
    const { content } = req.body;
    const { userId } = req.user;
    const db = readDB();

    const post = db.posts.find((p) => p.id === id);
    if (!post) {
      return createResponse(res, 404, "Không tìm thấy bài viết!");
    }

    if (post.userId !== userId) {
      return createResponse(res, 403, "Bạn không có quyền chỉnh sửa bài viết này!");
    }

    if (!content) {
      return createResponse(res, 400, "Nội dung bài viết không được để trống!");
    }


    post.content = content;
    post.updatedAt = new Date().toISOString();

    writeDB(db);

    return createResponse(res, 200, "Cập nhật bài viết thành công!", post);
  } catch (error) {
    return createResponse(res, 500, error.message || "Lỗi server!");
  }
};