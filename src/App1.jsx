import React, { useState } from "react";
// import './App.css'
import {
    MapContainer,
    TileLayer,
    Marker,
    Popup,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import "leaflet-routing-machine";
import "leaflet-routing-machine/dist/leaflet-routing-machine.css";

export default function App1() {
    const [map, setMap] = useState(null);
    const [source, setSource] = useState("");
    const [destination, setDestination] = useState("");


    // Convert location text -> coordinates using Nominatim API
    const getCoordinates = async (place) => {
        const res = await fetch(
            `https://nominatim.openstreetmap.org/search?format=json&q=${place}`
        );
        const data = await res.json();
        if (data.length > 0) {
            return [parseFloat(data[0].lat), parseFloat(data[0].lon)];
        }
        return null;
    };

    const showRoute = async () => {
        if (!map || !source || !destination) return;

        const srcCoords = await getCoordinates(source);
        const destCoords = await getCoordinates(destination);

        if (!srcCoords || !destCoords) {
            alert("Invalid locations");
            return;
        }

        // Clear old routes
        map.eachLayer((layer) => {
            if (layer instanceof L.Routing.Control) {
                map.removeControl(layer);
            }
        });

        // Routing
        L.Routing.control({
            waypoints: [
                L.latLng(srcCoords[0], srcCoords[1]),
                L.latLng(destCoords[0], destCoords[1]),
            ],
            lineOptions: {
                styles: [{ color: "blue", weight: 5 }],
            },
            altLineOptions: {
                styles: [{ color: "grey", weight: 3, dashArray: "5,5" }],
            },
            showAlternatives: true, // ✅ show shortest + longest path
            addWaypoints: false,
            routeWhileDragging: true,
            show: true,
        })
            .on("routesfound", function (e) {
                const routes = e.routes;
                let summary = "";
                routes.forEach((r, i) => {
                    summary += `Route ${i + 1}: ${Math.round(
                        r.summary.totalDistance / 1000
                    )} km, ${Math.round(r.summary.totalTime / 60)} mins\n`;
                });
                alert(summary);
            })
            .addTo(map);
    };

    return (
        <div>
            <div style={{ padding: "10px", background: "#f8f8f8" }}>
                <input
                    type="text"
                    placeholder="Enter Source"
                    value={source}
                    onChange={(e) => setSource(e.target.value)}
                />
                <input
                    type="text"
                    placeholder="Enter Destination"
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                />
                <button onClick={showRoute}>Get Directions</button>
            </div>

            <MapContainer
                center={[12.9716, 77.5946]} // Bangalore
                zoom={13}
                style={{ height: "80vh", width: "100%" }}
                whenCreated={setMap}
            >
                <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution='&copy; OpenStreetMap contributors'
                />
            </MapContainer>
        </div>
    );
}