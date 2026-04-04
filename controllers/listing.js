const Listing = require("../models/listing");
const axios = require('axios');

module.exports.index = async (req, res) => {
  const allListings = await Listing.find({});
  res.render("listings/index", { allListings });
}

module.exports.renderNewForm = (req, res) => {
    res.render("listings/new.ejs");
};

module.exports.showListing = async (req, res) => {
  let {id} = req.params;
  const listing = await Listing.findById(id)
  .populate({
    path: "reviews", 
    populate: {
      path: "author",
    },
  })
  .populate("owner");
  if (!listing) {
    req.flash("error", "Listing you requested for does not exist!");
    return res.redirect("/listings");
  }
  console.log(listing);
  res.render("listings/show.ejs", { listing });
};

module.exports.createListing = async (req, res, next) => {
    // 1. Nominatim API URL taiyar karein
    let location = req.body.listing.location;
    const geoUrl = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(location)}&limit=1`;

    try {
        // 2. Axios se geocoding request bhejein
        const response = await axios.get(geoUrl, {
            headers: { 'User-Agent': 'Wonderlust-App' } // Nominatim ke liye compulsory hai
        });

        // 3. Geometry data set karein
        if (response.data && response.data.length > 0) {
            const { lat, lon } = response.data[0];
            req.body.listing.geometry = {
                type: 'Point',
                coordinates: [parseFloat(lon), parseFloat(lat)] // GeoJSON standard: [lng, lat]
            };
        } else {
            // Agar location na mile toh default coordinates (Delhi) ya null set karein
            console.log("Location coordinates not found for:", location);
        }
    } catch (error) {
        console.error("Geocoding Error:", error.message);
    }

    // 4. Image aur Listing details handle karein
    let imgUrl = req.file.path;
    let filename = req.file.filename;

    const newListing = new Listing(req.body.listing);
    newListing.owner = req.user._id;
    newListing.image = { url: imgUrl, filename };

    // 5. Save karein aur Terminal par print karein
    let savedListing = await newListing.save();
    
    // Terminal par info print karna
    console.log(savedListing); 

    req.flash("success", "New Listing Created!");
    res.redirect("/listings");
};

//   module.exports.createListing = async (req, res, next) => {
//     let response = await.geocodingClilent
//     .forwardGeocode({
//       query: req.body.listing.location,
//       limit: ,
//     })
//     .send(); 


// let imgUrl = req.file.path;
//     let filename = req.file.filename;
//     const newListing = new Listing(req.body.listing);
//     newListing.owner = req.user._id;
//     newListing.image = { url: imgUrl, filename }; 
//     newListing.geometry = response.body.feature[0].geometry;

//    let saveListing = await newListing.save();
//    console.log(saveListing);
    
//     req.flash("success", "New Listing Created!");
//     res.redirect("/listings");
// };

  module.exports.renderEditForm = async (req, res) => {
    let { id } = req.params;
    const listing = await Listing.findById(id);
    if (!listing) {
      req.flash("error", "Listing you requested for does not exist!");
      return res.redirect("/listings");
    }

    let originalImageUrl = listing.image.url;
    originalImageUrl = originalImageUrl.replace("/uplaod", "/upload/w_250"); 
    res.render("listings/edit.ejs", { listing, originalImageUrl });
  };

  module.exports.updateListing = async (req, res) => {
    let { id } = req.params;
    let listing = await Listing.findByIdAndUpdate(id, { ...req.body.listing });

    if (typeof req.file !== "undefined") {
        let url = req.file.path;
        let filename = req.file.filename;
        listing.image = { url, filename };
        await listing.save();
    }

    req.flash("success", "Listing Updated!");
    res.redirect(`/listings/${id}`);
};

   module.exports.destroyListing = async (req, res) => {
  let { id } = req.params;
  let deletedListing = await Listing.findByIdAndDelete(id);
  console.log(deletedListing);
  req.flash("success", "Listing Deleted!");
  res.redirect("/listings");
};