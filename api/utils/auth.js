const jwt = require("jsonwebtoken");
const { Users } = require("../models/Users.js");
const { JWT_SECRET } = require("../config.js");

const getAuthenticatedUser = async (req) => {
  const token = req.cookies?.access_token;

  if (!token) {
    return { error: { status: 401, message: "No estás autenticado" } };
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    const user = await Users.findByPk(payload.id);

    if (!user) {
      return { error: { status: 404, message: "Usuario no encontrado" } };
    }

    return { user, payload };
  } catch (error) {
    return { error: { status: 401, message: "Sesión inválida o expirada" } };
  }
};

module.exports = { getAuthenticatedUser };