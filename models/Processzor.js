const mongoose = require("mongoose");

const processzorSchema = new mongoose.Schema(
    {
        id: { type: Number, required: true, unique: true },
        gyarto: { type: String, required: true, trim: true },
        tipus: { type: String, required: true, trim: true }
    },
    { collection: "processzor" }
);

module.exports = mongoose.model("Processzor", processzorSchema);