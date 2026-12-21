const passport = require("passport");
const Listing = require("./models/listings");
const Review = require("./models/review");

module.exports.isLoggedIn = (req, res, next) => {

    if (!req.isAuthenticated()) { // check login or not
        req.session.returnToUrl = req.originalUrl;
        console.log(req.session.returnToUrl);
        req.flash("error", "You must be Logged In To Create Listing");
        return res.redirect("/login");
    }
    next();
}

module.exports.savereturnUrl = (req, res, next) => {
    if (req.session.returnToUrl) {
        res.locals.redirectUrl = req.session.returnToUrl;
    }
    next();
}

module.exports.isOwner = async (req, res, next) => {
    let { id } = req.params;
    let listing = await Listing.findById(id);

    // not match
    if (!listing.owner._id.equals(res.locals.currUser._id)) {
        req.flash("error", "You are not Owner Of Listing");
        return res.redirect(`/listings/${id}`);
    }
    next();
}

module.exports.isReviewAuthor = async (req, res, next) => {
    let { id, review_id } = req.params;
    let review = await Review.findById(review_id);

    // not match
    if (!review.author._id.equals(res.locals.currUser._id)) {
        req.flash("error", "You are not Author Of Review");
        return res.redirect(`/listings/${id}`);
    }
    next();
}