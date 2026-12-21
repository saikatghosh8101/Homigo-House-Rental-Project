const express = require("express");
const router = express.Router();
const multer = require('multer')
const { storage } = require("../cloudConfig")
const upload = multer({ storage })

const wrapAsync = require("../utils/wrapAsync");
const Listing = require("../models/listings");
const { listingSchema, reviewSchema } = require("../schemavalidation");
const ExpressError = require("../utils/ExpressError");
const { isLoggedIn, isOwner } = require("../middleware");
const { ListingControllerIndexRoute, ListingControllerCreateRoute, ListingControllerShowRoute, ListingControllerEditRoute, ListingControllerUpdateRoute, ListingControllerDeleteRoute } = require("../controllers/listing");


function validateListing(req, res, next) {

    let { error } = listingSchema.validate(req.body);

    if (error) {
        const errMessage = error.details.map(er => er.message).join(", ");
        throw new ExpressError(404, errMessage);
    }
    else {
        console.log("Validation Success")
        next();
    }
}

router.route("/")
    .get(wrapAsync(ListingControllerIndexRoute))
    .post(isLoggedIn, validateListing, upload.single('listing[image]'), wrapAsync(ListingControllerCreateRoute));

// Index Route -> Previous Version
// router.get("/", wrapAsync(ListingControllerIndexRoute)); // Present in controllers/listings.js


// New Route
router.get("/new", isLoggedIn, (req, res) => {
    res.render("listings/new.ejs")
})


// Create Route -> Previous Version
// router.post("/", isLoggedIn, validateListing, wrapAsync(ListingControllerCreateRoute));

router.route("/:id")
    .get(wrapAsync(ListingControllerShowRoute))
    .put(isLoggedIn, isOwner, validateListing, upload.single('listing[image]'), wrapAsync(ListingControllerUpdateRoute))
    .delete(isLoggedIn, isOwner, wrapAsync(ListingControllerDeleteRoute));


// Show Route -> Previous Version
// router.get("/:id", wrapAsync(ListingControllerShowRoute));


// Edit Route
router.get("/:id/edit", isLoggedIn, isOwner, wrapAsync(ListingControllerEditRoute));


// Update Route
// router.put("/:id", isLoggedIn, isOwner, validateListing, wrapAsync(ListingControllerUpdateRoute))


// Delete Route
// router.delete("/:id", isLoggedIn, isOwner, wrapAsync(ListingControllerDeleteRoute));



module.exports = router;