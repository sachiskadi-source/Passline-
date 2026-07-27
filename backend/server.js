require("dotenv").config();
const express = require("express");
const http = require("http");
const cors = require("cors");
const morgan = require("morgan");
const { Server } = require("socket.io");

const connectDB = require("./src/config/db");
const { notFound, errorHandler } = require("./src/middleware/errorHandler");
const { verifyToken } = require("./src/utils/token");

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: process.env.CLIENT_URL || "*", credentials: true },
});

// --- Socket.IO: real-time order/table/queue/notification updates ---
io.on("connection", (socket) => {
  socket.on("auth", (token) => {
    try {
      const payload = verifyToken(token);
      socket.join(`user:${payload.id}`);
    } catch (_) {
      // ignore invalid tokens — socket just won't receive personal notifications
    }
  });
});

connectDB();

app.use(cors({ origin: process.env.CLIENT_URL || "*", credentials: true }));
app.use(express.json());
app.use(morgan("dev"));

// Make `io` available to every controller via req.io
app.use((req, res, next) => {
  req.io = io;
  next();
});

app.get("/api/health", (req, res) => res.json({ status: "ok", service: "passline-api" }));

app.use("/api/auth", require("./src/routes/auth"));
app.use("/api/menu", require("./src/routes/menu"));
app.use("/api/tables", require("./src/routes/tables"));
app.use("/api/reservations", require("./src/routes/reservations"));
app.use("/api/orders", require("./src/routes/orders"));
app.use("/api/inventory", require("./src/routes/inventory"));
app.use("/api/staff", require("./src/routes/staff"));
app.use("/api/analytics", require("./src/routes/analytics"));
app.use("/api/ai", require("./src/routes/ai"));
app.use("/api/notifications", require("./src/routes/notifications"));

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Passline API listening on port ${PORT}`));
