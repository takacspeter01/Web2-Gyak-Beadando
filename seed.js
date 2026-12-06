require("dotenv").config();
const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");

const Oprendszer = require("./models/Oprendszer");
const Processzor = require("./models/Processzor");
const Gep = require("./models/Gep");

function parseTsv(filePath) {
    const raw = fs.readFileSync(filePath, "utf8").trim();
    const lines = raw.split(/\r?\n/);
    const headers = lines[0].split("\t").map((h) => h.trim());

    return lines.slice(1).filter(Boolean).map((line) => {
        const cols = line.split("\t");
        const row = {};
        headers.forEach((header, idx) => {
            row[header] = (cols[idx] ?? "").trim();
        });
        return row;
    });
}

async function runSeed() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log("Csatlakozva a MongoDB Atlas-hoz.");

        const oprendszerRows = parseTsv(path.join(__dirname, "data", "oprendszer.txt"));
        const processzorRows = parseTsv(path.join(__dirname, "data", "processzor.txt"));
        const gepRows = parseTsv(path.join(__dirname, "data", "gep.txt"));

        await Oprendszer.deleteMany({});
        await Processzor.deleteMany({});
        await Gep.deleteMany({});

        await Oprendszer.insertMany(
            oprendszerRows.map((r) => ({
                id: Number(r.id),
                nev: r.nev
            }))
        );

        await Processzor.insertMany(
            processzorRows.map((r) => ({
                id: Number(r.id),
                gyarto: r.gyarto,
                tipus: r.tipus
            }))
        );

        await Gep.insertMany(
            gepRows.map((r) => ({
                gyarto: r.gyarto,
                tipus: r.tipus,
                kijelzo: Number(r.kijelzo.replace(",", ".")),
                memoria: Number(r.memoria),
                merevlemez: Number(r.merevlemez),
                videovezerlo: r.videovezerlo,
                ar: Number(r.ar),
                processzorid: Number(r.processzorid),
                oprendszerid: Number(r.oprendszerid),
                db: Number(r.db)
            }))
        );

        console.log(
            `Sikeres importálás: ${oprendszerRows.length} oprendszer, ${processzorRows.length} processzor, ${gepRows.length} gép.`
        );
    } catch (err) {
        console.error("Hiba az importálás során:", err);
    } finally {
        await mongoose.disconnect();
    }
}

runSeed();