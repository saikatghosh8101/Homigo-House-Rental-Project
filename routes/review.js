const express = require("express");
const router = express.Router({ mergeParams: true });

const wrapAsync = require("../utils/wrapAsync");
const { listingSchema, reviewSchema } = require("../schemavalidation");
const ExpressError = require("../utils/ExpressError");
const Listing = require("../models/listings");

const Review = require("../models/review");
const { isLoggedIn, isReviewAuthor } = require("../middleware");
const { ReviewControllersPostRoute, ReviewControllersDeleteRoute } = require("../controllers/review");


// Validate Reviews
function validateReview(req, res, next) {

    console.log(req.body);

    if (!req.body || Object.keys(req.body).length === 0) {
        throw new ExpressError(400, "Review data is required");
    }

    let { error } = reviewSchema.validate(req.body);

    if (error) {
        const errMessage = error.details.map(er => er.message).join(", ");
        throw new ExpressError(404, errMessage);
    }
    else {
        console.log("Validation Success")
        next();
    }
}

// Reviews
// Post Route
router.post("/", isLoggedIn, validateReview, wrapAsync(ReviewControllersPostRoute));

// Delete Review Route
router.delete("/:review_id", isLoggedIn, isReviewAuthor, wrapAsync(ReviewControllersDeleteRoute));

module.exports = router;