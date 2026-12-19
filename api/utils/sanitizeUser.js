const sanitizeUser = (user) => {
  if (!user) return null;

  const values = typeof user.toJSON === "function" ? user.toJSON() : user;
  const { password, ...safeUser } = values;

  return safeUser;
};

module.exports = { sanitizeUser };