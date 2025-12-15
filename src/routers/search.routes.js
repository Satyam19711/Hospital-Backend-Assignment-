const express = require("express");
const { searchDoctorsController } = require("../controllers/search.controller");

const searchDoctorsRouter = express.Router();

searchDoctorsRouter.get("/doctors", searchDoctorsController);

module.exports = searchDoctorsRouter;
