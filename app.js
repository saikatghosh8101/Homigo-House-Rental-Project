if (process.env.NODE_ENV != 'production') {
    require('dotenv').config()
}

const express = require("express");
const app = express();
const mongoose = require("mongoose");
const PORT = 3000;
const Listing = require("./models/listings");
const Review = require("./models/review")
const path = require("path");
const methodOverride = require("method-override");

const User = require("./models/users")
const passport = require("passport");
const LocalStrategy = require("passport-local")

const listingRouter = require("./routes/listing")
const reviewRouter = require("./routes/review")
const userRouter = require("./routes/user")

const session = require("express-session");
const MongoStore = require('connect-mongo').default;
const flash = require("connect-flash")

const ejsMate = require("ejs-mate");
const wrapAsync = require("./utils/wrapAsync");
const ExpressError = require("./utils/ExpressError");

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));
app.engine("ejs", ejsMate);
app.use(express.static(path.join(__dirname, "/public")));
app.use(express.json()); // only needed if you send JSON

let urldb = process.env.ATLASDB_URL;
main()
    .then(() => {
        console.log("Database Connection Successful")
    })
    .catch((err) => {
        console.log(err)
    })

async function main() {
    await mongoose.connect(urldb)
}

const store = MongoStore.create({
    mongoUrl: urldb,
    crypto: {
        secret: process.env.SECRET
    },
    touchAfter: 24 * 3600
});

store.on("error", (err) => {
    console.log("Error in mongo Session Store", err);
});

const sessionOptions = ({
    store,
    secret: process.env.SECRET,
    resave: false,
    saveUninitialized: true,
    cookie: {
        expires: Date.now() + 7 * 24 * 60 * 60 * 1000,
        maxAge: 7 * 24 * 60 * 60 * 1000,
        httpOnly: true
    }
})



app.use(session(sessionOptions));
app.use(flash());

app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));

passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

app.use((req, res, next) => {
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    res.locals.currUser = req.user;
    next();
})



// Demo User Route
app.get("/demouser", async (req, res) => {
    let fakUser = new User({
        email: "ghoshsaikat09876@gmail.com",
        username: "saikatghosh"
    });

    let registerUser = await User.register(fakUser, "hellosaikat"); // hellosaikat -> password
    res.send(registerUser);
})

// Accept All Request on listings
app.use("/listings", listingRouter);

// Accept All Request on reviews
app.use("/listings/:id/reviews", reviewRouter);

// Accespt all request on users
app.use("/", userRouter);

// 404 Error Middleware
app.use((req, res, next) => {
    next(new ExpressError(404, "Page Not Found"));
});

app.use((err, req, res, next) => {
    console.error(err.stack);   // 👈 add this line
    let { statusCode = 500, message = "Something Went Wrong" } = err;
    res.status(statusCode).render("error.ejs", { message });
})

app.listen(PORT, () => {
    console.log("Server is Started...")
})