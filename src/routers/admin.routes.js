const express = require("express");
const auth = require("../middlewares/auth.middleware");
const role = require("../middlewares/role.middleware");
const { createDoctorController } = require("../controllers/admin.controller");

const adminRouter = express.Router();

adminRouter.post("/create-doctor", auth, role("admin"), createDoctorController);

module.exports = adminRouter;
