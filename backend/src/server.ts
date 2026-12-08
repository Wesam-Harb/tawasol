import app from "./app.js";
import db from "./config/db.js";

db();

app.listen(3000, () => {
  console.log("Server is running on port 3000");
});
