export default function admin(req, res, next) {
  if (req.user.role !== "ADMIN") {
    return res.status(403).json({
      message: "Akses ditolak. Admin only.",
    });
  }

  next();
}
