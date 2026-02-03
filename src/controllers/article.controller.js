import prisma from "../config/db.js";

/* =====================
   GET ALL ARTICLES (PUBLIC)
===================== */
export const getArticles = async (_req, res) => {
  try {
    const articles = await prisma.article.findMany({
      where: {
        published: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return res.json(articles);
  } catch (error) {
    console.error("GET ARTICLES ERROR:", error);
    return res.status(500).json({
      message: "Gagal mengambil data artikel",
    });
  }
};

/* =====================
   GET ARTICLE DETAIL (PUBLIC)
===================== */
export const getArticleDetail = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({
        message: "ID artikel tidak valid",
      });
    }

    // 🔥 PAKAI findUnique → LEBIH TEPAT UNTUK ID
    const article = await prisma.article.findUnique({
      where: { id },
    });

    if (!article || !article.published) {
      return res.status(404).json({
        message: "Artikel tidak ditemukan",
      });
    }

    return res.json(article);
  } catch (error) {
    console.error("GET ARTICLE DETAIL ERROR:", error);
    return res.status(500).json({
      message: "Gagal mengambil detail artikel",
    });
  }
};

/* =====================
   CREATE ARTICLE (ADMIN)
===================== */
export const createArticle = async (req, res) => {
  try {
    const { title, content, published = true } = req.body;

    if (!title || !content) {
      return res.status(400).json({
        message: "Judul dan konten wajib diisi",
      });
    }

    const article = await prisma.article.create({
      data: {
        title,
        content,
        published,
      },
    });

    return res.status(201).json(article);
  } catch (error) {
    console.error("CREATE ARTICLE ERROR:", error);
    return res.status(500).json({
      message: "Gagal membuat artikel",
    });
  }
};
