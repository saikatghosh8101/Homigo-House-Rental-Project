const Listing = require("../models/listings");
const Review = require("../models/review");

// Post Route Controller of rEVIEW
module.exports.ReviewControllersPostRoute = async (req, res) => {

    // find listing
    let listing = await Listing.findById(req.params.id);

    let newReview = new Review(req.body.review);
    newReview.author = req.user._id;
    listing.reviews.push(newReview);


    await newReview.save();
    await listing.save();
    req.flash("success", "New Review Created!");
    res.redirect(`/listings/${listing._id}`);
}


// Delete Route Controller of rEVIEW
module.exports.ReviewControllersDeleteRoute = async (req, res, next) => {

    let { id, review_id } = req.params;

    await Listing.findByIdAndUpdate(id, { $pull: { reviews: review_id } }); // delete from listing reviews array 
    await Review.findByIdAndDelete(review_id);// delete from review collection
    req.flash("success", "Review Deleted!");
    res.redirect(`/listings/${id}`);
}