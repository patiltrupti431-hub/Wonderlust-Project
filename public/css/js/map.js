document.addEventListener("DOMContentLoaded", function () {

    // safety check
    if (!coordinates || coordinates.length !== 2) {
        console.warn("Map not shown: coordinates missing");
        return;
    }

    const listingMap = L.map("map").setView(
        [coordinates[1], coordinates[0]], 10
    );

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap contributors"
    }).addTo(listingMap);

    L.marker([coordinates[1], coordinates[0]])
        .addTo(listingMap)
        .bindPopup(`
            <h4>${listingTitle}</h4>
            <p>Exact location will be provided after booking</p>
        `)
        .openPopup();
});