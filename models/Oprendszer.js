const mongoose = require("mongoose");

const oprendszerSchema = new mongoose.Schema(
    {
        id: { type: Number, required: true, unique: true },
        nev: { type: String, required: true, trim: true }
    },
    { collection: "oprendszer" }
);

module.exports = mongoose.model("Oprendszer", oprendszerSchema);