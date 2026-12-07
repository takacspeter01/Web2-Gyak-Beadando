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