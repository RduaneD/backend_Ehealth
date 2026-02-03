import prisma from "../config/db.js";

/* =====================
   CREATE CONSULTATION (USER)
===================== */
export const createConsultation = async (req, res) => {
  try {
    const { complaint, category, duration, history, allergy } = req.body;

    if (!complaint || !category || !duration) {
      return res.status(400).json({
        message: "Data konsultasi tidak lengkap",
      });
    }

    const consultation = await prisma.consultation.create({
      data: {
        complaint,
        category,
        duration,
        history,
        allergy,
        userId: req.user.id,
        status: "WAITING",
      },
    });

    res.status(201).json(consultation);
  } catch (error) {
    console.error("CREATE CONSULTATION ERROR:", error);
    res.status(500).json({
      message: "Gagal membuat konsultasi",
    });
  }
};

/* =====================
   GET CONSULTATIONS
   USER  : miliknya
   ADMIN : semua
===================== */
export const getMyConsultations = async (req, res) => {
  try {
    const where =
      req.user.role === "ADMIN" ? {} : { userId: req.user.id };

    const consultations = await prisma.consultation.findMany({
      where,
      include: {
        user: {
          select: { id: true, name: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    res.json(consultations);
  } catch (error) {
    console.error("GET CONSULTATIONS ERROR:", error);
    res.status(500).json({
      message: "Gagal mengambil data konsultasi",
    });
  }
};

/* =====================
   GET CONSULTATION DETAIL
===================== */
export const getConsultationDetail = async (req, res) => {
  try {
    const consultation = await prisma.consultation.findUnique({
      where: { id: req.params.id },
      include: {
        messages: {
          orderBy: { createdAt: "asc" },
        },
        recommendations: {
          include: {
            medicine: true,
          },
        },
        user: {
          select: { id: true, name: true },
        },
      },
    });

    if (!consultation) {
      return res.status(404).json({
        message: "Konsultasi tidak ditemukan",
      });
    }

    if (
      req.user.role !== "ADMIN" &&
      consultation.userId !== req.user.id
    ) {
      return res.status(403).json({
        message: "Tidak diizinkan",
      });
    }

    res.json(consultation);
  } catch (error) {
    console.error("GET CONSULTATION DETAIL ERROR:", error);
    res.status(500).json({
      message: "Gagal mengambil detail konsultasi",
    });
  }
};

/* =====================
   SEND MESSAGE
===================== */
export const sendMessage = async (req, res) => {
  try {
    const { message } = req.body;

    if (!message?.trim()) {
      return res.status(400).json({
        message: "Pesan tidak boleh kosong",
      });
    }

    const consultation = await prisma.consultation.findUnique({
      where: { id: req.params.id },
    });

    if (!consultation) {
      return res.status(404).json({
        message: "Konsultasi tidak ditemukan",
      });
    }

    if (
      req.user.role !== "ADMIN" &&
      consultation.userId !== req.user.id
    ) {
      return res.status(403).json({
        message: "Tidak diizinkan",
      });
    }

    const sender =
      req.user.role === "ADMIN" ? "MEDIC" : "USER";

    const msg = await prisma.consultationMessage.create({
      data: {
        consultationId: consultation.id,
        sender,
        message,
      },
    });

    // 🔥 AUTO UPDATE STATUS
    if (
      sender === "MEDIC" &&
      consultation.status === "WAITING"
    ) {
      await prisma.consultation.update({
        where: { id: consultation.id },
        data: { status: "ANSWERED" },
      });
    }

    res.status(201).json(msg);
  } catch (error) {
    console.error("SEND MESSAGE ERROR:", error);
    res.status(500).json({
      message: "Gagal mengirim pesan",
    });
  }
};

/* =====================
   ADD RECOMMENDATION (ADMIN)
   🔥 NEON SAFE VERSION
===================== */
export const addRecommendation = async (req, res) => {
  try {
    if (req.user.role !== "ADMIN") {
      return res.status(403).json({
        message: "Hanya admin yang dapat memberi rekomendasi",
      });
    }

    const { medicineId, instruction, qty } = req.body;

    if (!medicineId) {
      return res.status(400).json({
        message: "Medicine ID wajib diisi",
      });
    }

    // ❌ NO include here (Neon HTTP safe)
    const created = await prisma.consultationRecommendation.create({
      data: {
        consultationId: req.params.id,
        medicineId,
        note: instruction,
        qty: qty || 1,
      },
    });

    // ✅ Fetch with relation separately
    const recommendation =
      await prisma.consultationRecommendation.findUnique({
        where: { id: created.id },
        include: {
          medicine: true,
        },
      });

    res.status(201).json(recommendation);
  } catch (error) {
    console.error("ADD RECOMMENDATION ERROR:", error);
    res.status(500).json({
      message: "Gagal menambahkan rekomendasi",
    });
  }
};

/* =====================
   DELETE RECOMMENDATION (ADMIN)
===================== */
export const removeRecommendation = async (req, res) => {
  try {
    if (req.user.role !== "ADMIN") {
      return res.status(403).json({
        message: "Hanya admin yang dapat menghapus rekomendasi",
      });
    }

    await prisma.consultationRecommendation.delete({
      where: { id: req.params.recId },
    });

    res.json({ success: true });
  } catch (error) {
    console.error("REMOVE RECOMMENDATION ERROR:", error);
    res.status(500).json({
      message: "Gagal menghapus rekomendasi",
    });
  }
};
