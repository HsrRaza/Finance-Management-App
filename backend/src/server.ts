import { connectDB } from "./config/db";
import { env } from "./config/env";
import { app } from "./app";

const port = env.PORT || 5001;

if (!process.env.VERCEL) {
  connectDB()
    .then(() => {
      app.listen(port, () => {
        console.log(`Server started successfully on port: ${port}`);
      });
    })
    .catch((err) => {
      console.error("MongoDB connection failed:", err);
      process.exit(1);
    });
}

export default app;
// Ensure CommonJS require() receives the Express app directly as well as .default
module.exports = Object.assign(app, { default: app, app });
