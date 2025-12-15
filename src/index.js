const app = require("./app");
const connectDB = require("./config/db");
require("dotenv").config();

const PORT = process.env.PORT || 2000;

app.listen(PORT, () => {
  console.log(`Hospital Server running on port ${PORT}`);
  connectDB();
});
