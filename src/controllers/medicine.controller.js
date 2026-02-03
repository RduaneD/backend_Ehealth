import prisma from "../config/db.js";

export const getMedicines = async (_, res) => {
  const medicines = await prisma.medicine.findMany({
    orderBy: { createdAt: "desc" },
  });
  res.json(medicines);
};

export const createMedicine = async (req, res) => {
  const { name, category, price, stock } = req.body;

  const medicine = await prisma.medicine.create({
    data: {
      name,
      category,
      price: Number(price),
      stock: Number(stock),
    },
  });

  res.status(201).json(medicine);
};
