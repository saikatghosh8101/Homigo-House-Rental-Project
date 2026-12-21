const express = require("express");
const router = express.Router();
const User = require("../models/users")
const passport = require("passport")
const { savereturnUrl } = require("../middleware");
const { UserControllersSignupPostRoute, UserControllersLoginPostRoute, UserControllersLogOutRoute } = require("../controllers/user");


router.route("/signup")
    .get((req, res) => {
        res.render("users/signup.ejs");
    })
    .post(UserControllersSignupPostRoute);

// router.get("/signup", (req, res) => {
//     res.render("users/signup.ejs");
// });

// router.post("/signup", UserControllersSignupPostRoute)


router.route("/login")
    .get((req, res) => {
        res.render("users/login.ejs");
    })
    .post(savereturnUrl, passport.authenticate("local", {
        failureRedirect: "/login", failureFlash: true, keepSessionInfo: true
    }), UserControllersLoginPostRoute);

// router.get("/login", (req, res) => {
//     res.render("users/login.ejs");
// });

// router.post("/login", savereturnUrl, passport.authenticate("local", {
//     failureRedirect: "/login", failureFlash: true, keepSessionInfo: true
// }), UserControllersLoginPostRoute);


// LogOut User
router.get("/logout", UserControllersLogOutRoute);
module.exports = router;