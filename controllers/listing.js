
const Listing = require("../models/listings")

// Index Route Controllers
module.exports.ListingControllerIndexRoute = async (req, res) => {
    const allListings = await Listing.find({}); // find data in database
    res.render("listings/index.ejs", { allListings })
    //console.log(allListings)
}

// Create Route Controllers
module.exports.ListingControllerCreateRoute = async (req, res) => {

    let url = req.file.path;
    let filename = req.file.filename;
    console.log(url, "..", filename);

    let listing = req.body.listing;

    let location = listing.location;

    let urlP = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(location)}`;

    let response = await fetch(urlP, {
        headers: {
            "User-Agent": "MapsLearningApp/1.0 (saikatghoshinter8101@gmail.com)"
        }
    });

    let data = await response.json();

    let lat = data[0].lat;
    let lng = data[0].lon;

    console.log("Latitude:", lat);
    console.log("Longitude:", lng);

    // wrap the plain URL string into the { url, filename } object the schema expects
    // listing.image = {
    //     url: listing.image || "https://images.unsplash.com/photo-1518791841217-8f162f1e1131",
    //     filename: "listing_image",
    // };

    let newListing = new Listing(listing);

    // fetch login user or owner
    newListing.owner = req.user._id;
    newListing.image = { url, filename };
    newListing.geometry = {
        type: "Point",
        coordinates: [lng, lat]
    };

    await newListing.save();
    req.flash("success", "New Listing is Created");
    res.redirect("/listings");
}


// Show Route Controllers
module.exports.ListingControllerShowRoute = async (req, res) => {
    let { id } = req.params;

    const listing = await Listing.findById(id)
        .populate({
            path: "reviews",
            populate: {
                path: "author",
            }
        }).populate("owner");

    if (!listing) {
        req.flash("error", "Listing You are requested for does not exists");
        return res.redirect("/listings");
    }

    // If geometry is missing, geocode it from location and save it for next time
    if (!listing.geometry || !listing.geometry.coordinates || listing.geometry.coordinates.length === 0) {
        try {
            let urlP = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(listing.location)}`;
            let response = await fetch(urlP, {
                headers: {
                    "User-Agent": "MapsLearningApp/1.0 (saikatghoshinter8101@gmail.com)"
                }
            });
            let data = await response.json();

            if (data && data.length > 0) {
                listing.geometry = {
                    type: "Point",
                    coordinates: [data[0].lon, data[0].lat]
                };
                await listing.save(); // cache it so we don't geocode again next time
            }
        } catch (err) {
            console.error("Geocoding failed for listing:", listing._id, err);
            // listing.geometry stays null/undefined — maps.js already handles this gracefully
        }
    }

    res.render("listings/show.ejs", { listing });
}






// Edit Route Controllers
module.exports.ListingControllerEditRoute = async (req, res) => {
    let { id } = req.params;
    let listing = await Listing.findById(id);
    if (!listing) {
        req.flash("error", "Listing You are requested for does not exists");
        return res.redirect("/listings")
    }

    let orinalImageUrl = listing.image.url;
    orinalImageUrl = orinalImageUrl.replace("/upload", "/upload/w_250")
    res.render("listings/edit.ejs", { listing, orinalImageUrl })
}

// Update Route Controllers
module.exports.ListingControllerUpdateRoute = async (req, res) => {
    let { id } = req.params;
    let listing = req.body.listing;
    // wrap the plain URL string into the { url, filename } object the schema expects
    // listing.image = {
    //     url: listing.image || "https://images.unsplash.com/photo-1518791841217-8f162f1e1131",
    //     filename: "listing_image",
    // };
    let getlisting = await Listing.findByIdAndUpdate(id, { ...req.body.listing })

    if (typeof req.file !== 'undefined') {
        let url = req.file.path;
        let filename = req.file.filename;
        getlisting.image = { url, filename };
        await getlisting.save();

    }
    req.flash("success", "Listing is Updated!");
    res.redirect(`/listings/${id}`);
}

// Delete Route Controllers
module.exports.ListingControllerDeleteRoute = async (req, res) => {
    let { id } = req.params;
    let deletedListing = await Listing.findByIdAndDelete(id);

    req.flash("success", "Listing Deleted!");
    res.redirect("/listings")
}