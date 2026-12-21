const mongoose = require("mongoose")
const Review = require("./review")
const User = require("./users");


const listingSchema = mongoose.Schema({
    title: {
        type: String,
        required: true
    },
    description: {
        type: String
    },
    image: {
        url: String,
        filename: String
    },
    price: {
        type: Number,
        required: true
    },
    location: {
        type: String,
        required: true
    },
    country: {
        type: String,
        required: true
    },
    reviews: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Review"
        }
    ],
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    },
    geometry: {
        type: {
            type: String, // Don't do `{ location: { type: String } }`
            enum: ['Point'], // 'location.type' must be 'Point'
            required: true
        },
        coordinates: {
            type: [Number],
            required: true
        }
    }
})


// Delete all review
listingSchema.post("findOneAndDelete", async (listing) => {

    if (listing.reviews.length > 0) {
        await Review.deleteMany({ _id: { $in: listing.reviews } })
    }

})

// Create Model
const Listing = mongoose.model('Listing', listingSchema)

module.exports = Listing