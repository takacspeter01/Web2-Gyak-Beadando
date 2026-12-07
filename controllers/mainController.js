const User = require("../models/User");
const Gep = require("../models/Gep");
const Oprendszer = require("../models/Oprendszer");
const Processzor = require("../models/Processzor");
const Message = require("../models/Message");
const bcrypt = require("bcrypt");

exports.homeIndex = (req, res) => { res.render("home"); };
exports.userIndex = (req, res) => { res.render("user"); };
exports.adminIndex = (req, res) => { res.render("admin"); };

exports.registerGet = (req, res) => { res.render("register"); };
exports.registerPost = async (req, res) => {
    const existingUser = await User.findOne({ username: req.body.username });
    if (existingUser) {
        req.session.message = "This user already exists!";
        return res.redirect("/register");
    }
    const hash = await bcrypt.hash(req.body.password, 10);
    await User.create({ username: req.body.username, password: hash, role: "user" });
    req.session.message = "Successful registration! You can log in.";
    res.redirect("/login");
};

exports.loginGet = (req, res) => { res.render("login"); };
exports.loginPost = async (req, res) => {
    const user = await User.findOne({ username: req.body.username });
    if (!user) {
        req.session.message = "Login failed!";
        return res.redirect("/login");
    }
    const ok = await bcrypt.compare(req.body.password, user.password);
    if (!ok) {
        req.session.message = "Login failed!";
        return res.redirect("/login");
    }
    req.session.user = { id: user._id, username: user.username, role: user.role };
    if (user.role === "admin") {
        res.redirect("/admin");
    } else {
        res.redirect("/user");
    }
};

exports.logout = (req, res) => {
    req.session.destroy(() => { res.redirect("/"); });
};

exports.adatbazisIndex = async (req, res) => {
    try {
        const [gepek, processzorok, oprendszerek] = await Promise.all([
            Gep.find().lean(),
            Processzor.find().sort({ id: 1 }).lean(),
            Oprendszer.find().sort({ id: 1 }).lean()
        ]);

        const procMap = new Map(processzorok.map((p) => [p.id, p]));
        const osMap = new Map(oprendszerek.map((o) => [o.id, o]));

        const gazdagGepek = gepek.map((g) => {
            const proc = procMap.get(g.processzorid);
            const os = osMap.get(g.oprendszerid);
            return {
                ...g,
                processzorNev: proc ? `${proc.gyarto} ${proc.tipus}` : `ID: ${g.processzorid}`,
                oprendszerNev: os ? os.nev : `ID: ${g.oprendszerid}`
            };
        });

        res.render("adatbazis", {
            gepek: gazdagGepek,
            processzorok,
            oprendszerek
        });
    } catch (err) {
        console.error("Hiba az adatbázis lekérdezésekor:", err);
        res.status(500).send("Szerverhiba az adatok betöltésekor.");
    }
};

exports.kapcsolatGet = (req, res) => {
    res.render("kapcsolat");
};

exports.kapcsolatPost = async (req, res) => {
    try {
        const { name, email, subject, message } = req.body;
        await Message.create({ name, email, subject, message });
        req.session.message = "Köszönjük az üzenetet! Sikeresen elküldtük.";
        res.redirect("/kapcsolat");
    } catch (err) {
        console.error("Üzenet mentési hiba:", err);
        req.session.message = "Hiba történt az üzenet küldése közben.";
        res.redirect("/kapcsolat");
    }
};

exports.uzenetekIndex = async (req, res) => {
    try {
        const uzenetek = await Message.find().sort({ createdAt: -1 }).lean();
        res.render("uzenetek", { uzenetek });
    } catch (err) {
        console.error("Üzenetek betöltési hiba:", err);
        res.redirect("/");
    }
};

exports.uzenetTorles = async (req, res) => {
    try {
        await Message.findByIdAndDelete(req.params.id);
        req.session.message = "Az üzenet törölve lett.";
        res.redirect("/uzenetek");
    } catch (err) {
        console.error("Üzenet törlési hiba:", err);
        res.redirect("/uzenetek");
    }
};

exports.uzenetTorles = async (req, res) => {
    try {
        await Message.findByIdAndDelete(req.params.id);
        req.session.message = "Az üzenet törölve lett.";
        res.redirect("/uzenetek");
    } catch (err) {
        console.error("Üzenet törlési hiba:", err);
        req.session.message = "Hiba történt az üzenet törlése közben.";
        res.redirect("/uzenetek");
    }
};

exports.diagramIndex = async (req, res) => {
    try {
        const statisztika = await Gep.aggregate([
            {
                $group: {
                    _id: "$gyarto",
                    darab: { $sum: 1 }
                }
            },
            {
                $sort: { _id: 1 }
            }
        ]);

        const labels = statisztika.map(g => g._id);
        const adatok = statisztika.map(g => g.darab);

        res.render("diagram", { labels, adatok });

    } catch (err) {
        console.error("Diagram betöltési hiba:", err);
        res.status(500).send("Hiba a diagram betöltésekor.");
    }
};

exports.crudIndex = async (req, res) => {
    try {
        const [gepek, processzorok, oprendszerek] = await Promise.all([
            Gep.find().sort({ gyarto: 1, tipus: 1 }).lean(),
            Processzor.find().lean(),
            Oprendszer.find().lean()
        ]);
        const procMap = new Map(
            processzorok.map(p => [p.id, p])
        );
        const osMap = new Map(
            oprendszerek.map(o => [o.id, o])
        );
        const gazdagGepek = gepek.map(g => {
            const proc = procMap.get(g.processzorid);
            const os = osMap.get(g.oprendszerid);
            return {
                ...g,
                processzorNev: proc
                    ? `${proc.gyarto} ${proc.tipus}`
                    : `ID: ${g.processzorid}`,
                oprendszerNev: os
                    ? os.nev
                    : `ID: ${g.oprendszerid}`
            };
        });
        res.render("crud", {
            gepek: gazdagGepek
        });
    } catch (err) {
        console.error("CRUD betöltési hiba:", err);
        res.status(500).send("Hiba az adatok betöltésekor.");
    }
};

exports.crudCreateGet = async (req, res) => {
    try {
        const processzorok = await Processzor.find().lean();
        const oprendszerek = await Oprendszer.find().lean();
        const valasztok = await crudValasztok();
        res.render("crudForm", {
            gep: {},
            processzorok,
            oprendszerek,
            valasztok,
            szerkesztes: false
        });
    } catch (err) {
        console.error(err);
        res.status(500).send("Hiba az űrlap betöltésekor.");
    }
};

exports.crudCreatePost = async (req, res) => {
    try {
        const adatok = await crudAdatok(req.body);
        await Gep.create(adatok);
        res.redirect("/crud");
        } catch (err) {
            console.error(err);
            res.status(400).send("Hiba: " + err.message);
        }
};

exports.crudUpdateGet = async (req, res) => {
    try {
        const gep = await Gep.findById(req.params.id).lean();

        if (!gep) {
            return res.status(404).send("A notebook nem található.");
        }
        const processzorok = await Processzor.find().lean();
        const oprendszerek = await Oprendszer.find().lean();
        const valasztok = await crudValasztok();
        res.render("crudForm", {
            gep,
            processzorok,
            oprendszerek,
            valasztok,
            szerkesztes: true
        });
    } catch (err) {
        console.error(err);
        res.status(500).send("Hiba a notebook betöltésekor.");
    }
};

exports.crudUpdatePost = async (req, res) => {
    try {
        const adatok = await crudAdatok(req.body);
        const gep = await Gep.findByIdAndUpdate(
            req.params.id,
            adatok,
            { runValidators: true }
        );
        if (!gep) {
            return res.status(404).send("A notebook nem található.");
        }
        res.redirect("/crud");
    } catch (err) {
        console.error(err);
        res.status(400).send("Hiba: " + err.message);
    }
};

exports.crudDelete = async (req, res) => {
    try {
        const gep = await Gep.findByIdAndDelete(req.params.id);
        if (!gep) {
            return res.status(404).send("A notebook nem található.");
        }
        res.redirect("/crud");
    } catch (err) {
        console.error(err);
        res.status(500).send("Hiba a notebook törlésekor.");
    }
};

async function crudValasztok() {
    return {
        gyartok: await Gep.distinct("gyarto"),
        kijelzok: await Gep.distinct("kijelzo"),
        memoriak: await Gep.distinct("memoria"),
        merevlemezek: await Gep.distinct("merevlemez"),
        videovezerlok: await Gep.distinct("videovezerlo")
    };
};

async function crudAdatok(body) {
    const adatok = {};
    const szovegesMezok =
    [
        "gyarto",
        "tipus",
        "videovezerlo"
    ];
    const szamMezok =
    [
        "kijelzo",
        "memoria",
        "merevlemez",
        "ar",
        "processzorid",
        "oprendszerid",
        "db"
    ];
    for (const mezo of szovegesMezok) {
        if (typeof body[mezo] !== "string" ||
            !body[mezo].trim()) {
            throw new Error("Hiányzó mező: " + mezo);
        }
        adatok[mezo] = body[mezo].trim();
    }
    for (const mezo of szamMezok) {
        const ertek = Number(body[mezo]);
        if (typeof body[mezo] !== "string" ||
            !body[mezo].trim() ||
            !Number.isFinite(ertek) ||
            ertek < 0 ||
            (mezo !== "kijelzo" && !Number.isInteger(ertek))) {
            throw new Error("Érvénytelen mező: " + mezo);
        }
        adatok[mezo] = ertek;
    }
    if (adatok.kijelzo <= 0) {
        throw new Error("Érvénytelen kijelzőméret.");
    }
    if (!await Processzor.exists({ id: adatok.processzorid })) {
        throw new Error("Érvénytelen processzor.");
    }
    if (!await Oprendszer.exists({ id: adatok.oprendszerid })) {
        throw new Error("Érvénytelen operációs rendszer.");
    }
    return adatok;
}