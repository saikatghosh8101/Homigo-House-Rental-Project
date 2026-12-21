const mongoose = require("mongoose")
const initdata = require("./data")
const Listings = require("../models/listings")
const Listing = require("../models/listings")

main()
    .then(() => {
        console.log("Database Connection Successful")
    })
    .catch((err) => {
        console.log(err)
    })

async function main() {
    await mongoose.connect("mongodb://127.0.0.1:27017/homigo")
}

const initDB = async () => {
    await Listings.deleteMany({}); // First Delete All Data
    initdata.data = initdata.data.map((listingData) => ({ ...listingData, owner: "6b24ad7cb859577c73919dfc" }))
    await Listing.insertMany(initdata.data);
    console.log("Data is Initialized");
}

initDB();


