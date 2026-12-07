const router = require("express").Router();
const controller = require("../controllers/mainController");

const isLoggedIn = (req, res, next) => {
    if (req.session.user) { return next(); }
    res.redirect("/login");
};

const isAdmin = (req, res, next) => {
    if (req.session.user && req.session.user.role === "admin") { return next(); }
    res.redirect("/");
};

router.get("/", controller.homeIndex);
router.get("/adatbazis", controller.adatbazisIndex);
router.get("/register", controller.registerGet);
router.post("/register", controller.registerPost);
router.get("/login", controller.loginGet);
router.post("/login", controller.loginPost);
router.get("/logout", controller.logout);
router.get("/user", isLoggedIn, controller.userIndex);
router.get("/admin", isAdmin, controller.adminIndex);
router.get("/kapcsolat", controller.kapcsolatGet);
router.post("/kapcsolat", controller.kapcsolatPost);
router.get("/uzenetek", isAdmin, controller.uzenetekIndex);
router.post("/uzenetek/:id/torles", isAdmin, controller.uzenetTorles);
router.get("/diagram", controller.diagramIndex);
router.get("/crud", isAdmin, controller.crudIndex);
router.get("/crud/uj", isAdmin, controller.crudCreateGet);
router.post("/crud/uj", isAdmin, controller.crudCreatePost);
router.get("/crud/:id/szerkesztes", isAdmin, controller.crudUpdateGet);
router.post("/crud/:id/szerkesztes", isAdmin, controller.crudUpdatePost);
router.post("/crud/:id/torles", isAdmin, controller.crudDelete);

module.exports = router;