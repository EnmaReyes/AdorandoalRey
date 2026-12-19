const bcrypt = require("bcryptjs");
const { Op } = require("sequelize");
const { Users } = require("../models/Users.js");
const jwt = require("jsonwebtoken");
const { JWT_SECRET } = require("../config.js");
const { sanitizeUser } = require("../utils/sanitizeUser.js");
const { authCookieOptions } = require("../utils/authCookie.js");
const { getAuthenticatedUser } = require("../utils/auth.js");

const register = async (req, res) => {
  try {
    const email = typeof req.body.email === "string" ? req.body.email.trim() : "";
    const username =
      typeof req.body.username === "string" ? req.body.username.trim() : "";
    const password =
      typeof req.body.password === "string" ? req.body.password : "";

    if (!email || !username || !password) {
      return res.status(400).json("Complete todos los campos.");
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json("Ingrese un correo válido.");
    }

    if (password.length < 6) {
      return res
        .status(400)
        .json("Incluir al menos 6 caracteres en la Contraseña.");
    }

    //? Verificar usuarios existentes por email o username
    const existingUsers = await Users.findAll({
      where: {
        [Op.or]: [{ email }, { username }],
      },
    });

    if (existingUsers.length > 0) {
      return res.status(409).json("Usuario Existente");
    }

    //? Hash de contraseña y crear usuario
    const salt = bcrypt.genSaltSync(10);
    const hash = bcrypt.hashSync(password, salt);

    await Users.create({
      email,
      username,
      password: hash,
    });

    return res.status(200).json("Usuario creado con éxito");
  } catch (error) {
    return res.status(500).json("Error en el servidor");
  }
};

const login = async (req, res) => {
  try {
    const username =
      typeof req.body.username === "string" ? req.body.username.trim() : "";
    const password =
      typeof req.body.password === "string" ? req.body.password : "";

    if (!username || !password) {
      return res.status(400).json("Complete todos los campos.");
    }

    const existingUser = await Users.findOne({
      where: {
        username,
      },
    });

    if (!existingUser) {
      return res.status(404).json("Usuario no existente");
    }

    const isPasswordCorrect = await bcrypt.compare(
      password,
      existingUser.password,
    );

    if (!isPasswordCorrect) {
      return res.status(400).json("Contraseña Errada");
    }

    const token = jwt.sign(
      { id: existingUser.id, admin: existingUser.admin },
      JWT_SECRET,
    );

    res
      .cookie("access_token", token, authCookieOptions)
      .status(200)
      .json(sanitizeUser(existingUser));
  } catch (error) {
    res.status(500).json("Error interno del servidor");
  }
};

const logout = (req, res) => {
  try {
    res.clearCookie("access_token", authCookieOptions).status(204).end();
  } catch (error) {
    res.status(500).json("Error interno del servidor");
  }
};

const me = async (req, res) => {
  const { user, error } = await getAuthenticatedUser(req);

  if (error) {
    return res.status(error.status).json(error.message);
  }

  return res.status(200).json(sanitizeUser(user));
};

module.exports = {
  register,
  login,
  logout,
  me,
};
