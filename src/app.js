const express = require("express");
const cors = require("cors");
const router = require("./routers/auth.routes");
const adminRouter = require("./routers/admin.routes");
const slotRouter = require("./routers/slot.routes");
const bookingRouter = require("./routers/booking.routes");
const consultationsRouter = require("./routers/consultation.routes");
const prescriptionRouter = require("./routers/prescription.routes");
const doctorDashboardRoutes = require("./routers/doctor.dashboard.routes");
const patientDashboardRoutes = require("./routers/patient.dashboard.routes");
const adminDashboardRouter = require("./routers/admin.dashboard.routes");
const searchDoctorsRouter = require("./routers/search.routes");
const auditRoutes = require("./routers/audit.routes");
const notificationRoutes = require("./routers/notification.routes");
const paymentRoutes = require("./routers/payment.routes");

require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

app.use("/auth", router);
app.use("/admin", adminRouter);
app.use("/slots", slotRouter);
app.use("/booking", bookingRouter);
app.use("/consultation", consultationsRouter);
app.use("/prescription", prescriptionRouter);
app.use("/doctor/dashboard", doctorDashboardRoutes);
app.use("/patient/dashboard", patientDashboardRoutes);
app.use("/admin/dashboard", adminDashboardRouter);
app.use("/search", searchDoctorsRouter);
app.use("/audit", auditRoutes);
app.use("/notifications", notificationRoutes);
app.use("/payment", paymentRoutes);

app.get("/", (req, res) => {
  res.send({ message: "Hello Satyam" });
});

module.exports = app;
