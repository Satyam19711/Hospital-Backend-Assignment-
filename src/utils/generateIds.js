exports.generateUserId = (role) => {
  let prefix = "";

  if (role === "doctor") prefix = "DOC";
  else if (role === "patient") prefix = "PAT";
  else if (role === "admin") prefix = "ADM";
  else prefix = "USR";

  // Generate random 6-character uppercase string
  const randomPart = Math.random().toString(36).substring(2, 8).toUpperCase();

  return `${prefix}-${randomPart}`;
};
