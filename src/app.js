
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/auth", require("./routes/auth"));
app.use("/api/events", require("./routes/events"));
app.use("/api/registrations", require("./routes/registrations"));
app.use("/api/saved", require("./routes/saved"));

app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "Welcome to CampusFlow API!"
    });
});

module.exports = app;
