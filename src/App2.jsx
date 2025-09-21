
import React, { useState } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
  useMap,
} from "react-leaflet";

// Helper component to recenter map
function RecenterMap({ coords }) {
  const map = useMap();
  if (coords) {
    map.setView(coords, 13);
  }
  return null;
}

export default function App2() {
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [startCoords, setStartCoords] = useState(null);
  const [endCoords, setEndCoords] = useState(null);
  const [routes, setRoutes] = useState([]);

  // Search function for location
  const fetchCoords = async (query) => {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${query}`
    );
    const data = await res.json();
    if (data.length > 0) {
      return [parseFloat(data[0].lat), parseFloat(data[0].lon)];
    }
    return null;
  };

  // Fetch route from OSRM API
  const fetchRoute = async () => {
    if (!startCoords || !endCoords) return;

    const url = `https://router.project-osrm.org/route/v1/driving/${startCoords[1]},${startCoords[0]};${endCoords[1]},${endCoords[0]}?overview=full&alternatives=true&geometries=geojson`;

    const res = await fetch(url);
    const data = await res.json();

    if (data.routes) {
      const parsedRoutes = data.routes.map((r) => ({
        coords: r.geometry.coordinates.map((c) => [c[1], c[0]]),
        distance: (r.distance / 1000).toFixed(2), // km
        duration: (r.duration / 60).toFixed(1), // minutes
      }));
      setRoutes(parsedRoutes);
    }
  };

  const handleStartSearch = async () => {
    const coords = await fetchCoords(start);
    if (coords) setStartCoords(coords);
  };

  const handleEndSearch = async () => {
    const coords = await fetchCoords(end);
    if (coords) setEndCoords(coords);
  };

  return (
    <div>
      {/* Search Inputs */}
      <div style={{ padding: "10px", textAlign: "center" }}>
        <input
          type="text"
          placeholder="Enter Start Location"
          value={start}
          onChange={(e) => setStart(e.target.value)}
          style={{ padding: "8px", marginRight: "5px" }}
        />
        <button onClick={handleStartSearch}>Set Start</button>

        <input
          type="text"
          placeholder="Enter Destination"
          value={end}
          onChange={(e) => setEnd(e.target.value)}
          style={{ padding: "8px", marginLeft: "20px", marginRight: "5px" }}
        />
        <button onClick={handleEndSearch}>Set Destination</button>

        <button
          onClick={fetchRoute}
          style={{
            marginLeft: "20px",
            padding: "8px 15px",
            background: "#007bff",
            color: "white",
            border: "none",
            borderRadius: "6px",
            cursor: "pointer",
          }}
        >
          Get Directions
        </button>
      </div>

      {/* Map */}
      <MapContainer
        center={[12.9716, 77.5946]}
        zoom={5}
        style={{ height: "90vh", width: "100%" }}
      >
        <TileLayer
          attribution='&copy; <a href="https://osm.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* Recenter when start set */}
        {startCoords && <RecenterMap coords={startCoords} />}

        {/* Markers */}
        {startCoords && (
          <Marker position={startCoords}>
            <Popup>Start: {start}</Popup>
          </Marker>
        )}
        {endCoords && (
          <Marker position={endCoords}>
            <Popup>Destination: {end}</Popup>
          </Marker>
        )}

        {/* Routes (shortest = blue, others = gray) */}
        {routes.map((r, idx) => (
          <Polyline
            key={idx}
            positions={r.coords}
            pathOptions={{
              color: idx === 0 ? "blue" : "gray",
              weight: idx === 0 ? 5 : 3,
            }}
          >
            <Popup>
              <b>{idx === 0 ? "Shortest Path" : "Alternative Path"}</b>
              <br />
              Distance: {r.distance} km
              <br />
              Duration: {r.duration} min
            </Popup>
          </Polyline>
        ))}
      </MapContainer>
    </div>
  );
}
