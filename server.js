const express = require("express");
const axios = require("axios");

const app = express();
const PORT = process.env.PORT || 3000;

// ====== API KEY CỦA BẠN ======
const API_KEY = "duybao095"; // đổi key tại đây

// ====== CACHE ======
const CACHE = {};

// ====== MIDDLEWARE CHECK KEY ======
function checkKey(req, res, next) {
  const key = req.query.apikey;
  if (!key) return res.json({ error: "Thiếu apikey" });
  if (key !== API_KEY) return res.json({ error: "API key không hợp lệ" });
  next();
}

// ====== SEARCH + CHỌN ======
app.get("/tiktok", checkKey, async (req, res) => {
  const q = req.query.q;
  const select = req.query.select;
  const user = req.query.user || req.ip;

  try {

    // ===== CHỌN SỐ =====
    if (select) {
      if (!CACHE[user])
        return res.json({ error: "Bạn chưa tìm video" });

      const index = parseInt(select) - 1;
      const video = CACHE[user][index];

      if (!video)
        return res.json({ error: "Số không hợp lệ" });

      return res.json({
        title: video.title,
        author: video.author.nickname,
        mp4: video.play,
        mp4_hd: video.hdplay,
        thumbnail: video.cover
      });
    }

    // ===== TÌM KIẾM =====
    if (!q) return res.json({ error: "Thiếu từ khóa q" });

    const response = await axios.get(
      "https://www.tikwm.com/api/feed/search",
      {
        params: {
          keywords: q,
          count: 10,
          cursor: 0
        }
      }
    );

    if (!response.data || !response.data.data)
      return res.json({ error: "Không có dữ liệu" });

    CACHE[user] = response.data.data;

    const list = response.data.data.map((v, i) => ({
      number: i + 1,
      title: v.title || "Không tiêu đề",
      author: v.author.nickname,
      views: v.play_count
    }));

    res.json({
      result: list,
      note: "Dùng &select=1 để lấy video"
    });

  } catch (err) {
    res.json({ error: "Lỗi hệ thống" });
  }
});

app.listen(PORT, () => {
  console.log("API chạy cổng " + PORT);
});
