const { Users } = require("../models/Users.js");
const { sanitizeUser } = require("../utils/sanitizeUser.js");
const { getAuthenticatedUser } = require("../utils/auth.js");

const userById = async (req, res) => {
  try {
    const { user, error } = await getAuthenticatedUser(req);

    if (error) {
      return res.status(error.status).json(error.message);
    }

    res.status(200).json(sanitizeUser(user));
  } catch (error) {
    res.status(500).json("Error interno del servidor");
  }
};

const updateUser = async (req, res) => {
  try {
    const { user, error } = await getAuthenticatedUser(req);

    if (error) {
      return res.status(error.status).json(error.message);
    }

    const userUpdate = {
      image: req.body.image,
      email: req.body.email,
      name: req.body.name,
      lastName: req.body.lastName,
    };

    const [rowsUpdated] = await Users.update(userUpdate, {
      where: {
        id: user.id,
      },
    });

    if (rowsUpdated === 0) {
      return res.status(404).json("No se encontró el usuario para actualizar");
    }

    const updatedUser = await Users.findByPk(user.id);

    res.json({
      message: "Usuario actualizado con éxito!",
      user: sanitizeUser(updatedUser),
    });
  } catch (updateError) {
    console.error("Error al actualizar el usuario:", updateError);
    res.status(500).json("Error al actualizar el usuario");
  }
};

module.exports = { userById, updateUser };
