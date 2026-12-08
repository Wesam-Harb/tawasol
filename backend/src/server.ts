import app from "./app.js";
import db from "./config/db.js";
import dotenv from "dotenv";
db();
dotenv.config();
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});


