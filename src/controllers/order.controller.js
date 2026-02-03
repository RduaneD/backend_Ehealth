import prisma from "../config/db.js";

/* =====================================================
   CREATE ORDER (USER)
   - NO nested write
   - NO transaction
   - SAFE for Prisma HTTP / Neon
===================================================== */
export const createOrder = async (req, res) => {
  try {
    const itemsPayload = req.body.items;

    if (!itemsPayload || itemsPayload.length === 0) {
      return res.status(400).json({ message: "Item kosong" });
    }

    // 1️⃣ Ambil semua obat terkait
    const medicines = await prisma.medicine.findMany({
      where: {
        id: {
          in: itemsPayload.map((i) => i.medicineId),
        },
      },
    });

    let total = 0;

    // 2️⃣ Validasi stok & hitung total
    for (const item of itemsPayload) {
      const med = medicines.find((m) => m.id === item.medicineId);

      if (!med) {
        return res.status(404).json({
          message: "Obat tidak ditemukan",
        });
      }

      if (med.stock < item.qty) {
        return res.status(400).json({
          message: `Stok ${med.name} tidak mencukupi`,
        });
      }

      total += med.price * item.qty;
    }

    // 3️⃣ Buat ORDER (tanpa items)
    const order = await prisma.order.create({
      data: {
        userId: req.user.id,
        total,
        status: "PROCESSING",
      },
    });

    // 4️⃣ Buat ORDER ITEMS satu per satu + update stok
    for (const item of itemsPayload) {
      const med = medicines.find((m) => m.id === item.medicineId);

      await prisma.orderItem.create({
        data: {
          orderId: order.id,
          medicineId: med.id,
          qty: item.qty,
          price: med.price,
        },
      });

      await prisma.medicine.update({
        where: { id: med.id },
        data: {
          stock: {
            decrement: item.qty,
          },
        },
      });
    }

    res.status(201).json({
      message: "Pesanan berhasil dibuat",
      orderId: order.id,
    });
  } catch (err) {
    console.error("CREATE ORDER ERROR:", err);
    res.status(500).json({
      message: "Gagal membuat pesanan",
    });
  }
};

/* =====================================================
   GET MY ORDERS (USER)
===================================================== */
export const getMyOrders = async (req, res) => {
  try {
    const orders = await prisma.order.findMany({
      where: {
        userId: req.user.id,
      },
      include: {
        items: {
          include: {
            medicine: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    res.json(orders);
  } catch (err) {
    console.error("GET MY ORDERS ERROR:", err);
    res.status(500).json({
      message: "Gagal mengambil pesanan",
    });
  }
};

/* =====================================================
   GET ALL ORDERS (ADMIN)
===================================================== */
export const getAllOrders = async (req, res) => {
  try {
    const orders = await prisma.order.findMany({
      include: {
        user: {
          select: {
            name: true,
            email: true,
          },
        },
        items: {
          include: {
            medicine: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    res.json(orders);
  } catch (err) {
    console.error("GET ALL ORDERS ERROR:", err);
    res.status(500).json({
      message: "Gagal mengambil semua pesanan",
    });
  }
};

/* =====================================================
   GET ORDER DETAIL (ADMIN) 🔥 WAJIB ADA
===================================================== */
export const getOrderDetail = async (req, res) => {
  try {
    const { id } = req.params;

    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            name: true,
            email: true,
          },
        },
        items: {
          include: {
            medicine: true,
          },
        },
      },
    });

    if (!order) {
      return res.status(404).json({
        message: "Order tidak ditemukan",
      });
    }

    res.json(order);
  } catch (err) {
    console.error("GET ORDER DETAIL ERROR:", err);
    res.status(500).json({
      message: "Gagal mengambil detail order",
    });
  }
};

/* =====================================================
   UPDATE ORDER STATUS (ADMIN)
===================================================== */
export const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const allowedStatus = ["PROCESSING", "SHIPPED", "COMPLETED"];

    if (!allowedStatus.includes(status)) {
      return res.status(400).json({
        message: "Status tidak valid",
      });
    }

    const order = await prisma.order.findUnique({
      where: { id },
    });

    if (!order) {
      return res.status(404).json({
        message: "Order tidak ditemukan",
      });
    }

    // 🔒 Status harus berurutan
    const currentIndex = allowedStatus.indexOf(order.status);
    const nextIndex = allowedStatus.indexOf(status);

    if (nextIndex !== currentIndex + 1) {
      return res.status(400).json({
        message: `Perubahan status tidak valid dari ${order.status} ke ${status}`,
      });
    }

    const updated = await prisma.order.update({
      where: { id },
      data: { status },
    });

    res.json(updated);
  } catch (err) {
    console.error("UPDATE ORDER STATUS ERROR:", err);
    res.status(500).json({
      message: "Gagal memperbarui status order",
    });
  }
};
