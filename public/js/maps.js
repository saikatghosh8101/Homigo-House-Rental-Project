if (listingData.geometry && listingData.geometry.coordinates) {
    let lng = listingData.geometry.coordinates[0];
    let lat = listingData.geometry.coordinates[1];
    let locationName = listingData.location;

    console.log(lat, lng, locationName);

    var map = L.map('map', {
        center: [lat, lng],
        zoom: 8
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap'
    }).addTo(map);

    const redIcon = L.icon({
        iconUrl: "/images/mapmarkericon.jpg",
        shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
        iconSize: [35, 35],
        iconAnchor: [17, 35],
        popupAnchor: [0, -35]
    });

    L.marker([lat, lng], { icon: redIcon }).addTo(map)
        .bindPopup(`<b>${locationName}</b><br>Exact Location shared after booking`)
        .openPopup();

    // Fix map rendering as grey/blank tiles when container size changes after load
    setTimeout(() => map.invalidateSize(), 200);
} else {
    console.warn("No geometry data available for this listing — map not rendered.");
    document.getElementById("map").innerHTML = "<p>Location map unavailable.</p>";
}