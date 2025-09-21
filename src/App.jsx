import { useEffect, useState } from 'react'
import './App.css'
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap, ZoomControl } from "react-leaflet";
import "leaflet/dist/leaflet.css";
// import L from "leaflet";
import * as turf from "@turf/turf";
import GpsNotFixedIcon from '@mui/icons-material/GpsNotFixed';
import DirectionsIcon from '@mui/icons-material/Directions';
import CloseIcon from '@mui/icons-material/Close';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import PanoramaFishEyeIcon from '@mui/icons-material/PanoramaFishEye';
import IconButton from '@mui/material/IconButton';
import GpsButton from './assets/GpsButton';
import Tooltip from '@mui/material/Tooltip';
import Button from '@mui/material/Button';

// import "leaflet/dist/leaflet.css";
import L, { marker } from "leaflet";
import "leaflet-routing-machine";
import "leaflet-routing-machine/dist/leaflet-routing-machine.css";

// Fix marker icons issue in Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

// Helper component to fly map to location
function FlyToLocation({ position }) {
  const map = useMap();
  if (position) {
    map.flyTo(position, 13);
  }
  return null;
}

export default function App() {
  const [searchQuery, setSearchQuery] = useState("");
  const [distance, setDistance] = useState(null);

  const [userLocation, setUserLocation] = useState([13.0837, 80.2702]);// default chennai
  // const [userLocation, setUserLocation] = useState([12.9716, 77.5946]);
  // const [userLocation, setUserLocation] = useState(null);
  // const success=false;
  const [success, setSuccess] = useState(false);
  const [radius, setRadius] = useState(5000);
  const [markers, setMarkers] = useState([]);


  // Function to fetch POIs (restaurants, hotels, petrol bunks)
  const fetchPOI = async (type) => {
    // Example bounding box (Bangalore area) → change to your city
    const overpassUrl = `
      https://overpass-api.de/api/interpreter?data=[out:json];
      node[amenity=${type}] (12.90,77.50,13.10,77.70);
      
      out;
    `;
    // (12.90,77.50,13.10,77.70);

    const res = await fetch(overpassUrl);
    const data = await res.json();

    const poiMarkers = data.elements.map((place) => ({
      lat: place.lat,
      lng: place.lon,
      name: place.tags.name || type,
    }));

    setMarkers(poiMarkers);
  };



  // ✅ Haversine formula to calculate distance (in KM)
  const getDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371; // km
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return (R * c).toFixed(2); // km
  };

  // 🔍 Search location using OpenStreetMap Nominatim
  const handleSearch = async () => {
    if (!searchQuery) return;

    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${searchQuery}`
    );
    const data = await res.json();

    if (data.length > 0) {
      const lat = parseFloat(data[0].lat);
      const lon = parseFloat(data[0].lon);
      const display_name = data[0].display_name;
      // //Add searched location as a marker
      const newMarker = { lat, lng: lon, display_name };
      // setMarkers((prev) => [...prev, newMarker]);
      const updatedMarkers = [...markers, newMarker];
      setMarkers(updatedMarkers);

      // // If 2 markers, calculate distance
      // if (markers.length === 2) {
      //   const from = turf.point([markers[0].lng, markers[0].lat]);
      //   const to = turf.point([lon, lat]);
      //   const options = { units: "kilometers" };
      //   const dist = turf.distance(from, to, options).toFixed(2);
      //   setDistance(dist);
      // }

      // // If 2 markers, calculate distance
      if (updatedMarkers.length === 2) {
        const from = turf.point([
          updatedMarkers[0].lng,
          updatedMarkers[0].lat,
        ]);
        const to = turf.point([lon, lat]);
        const options = { units: "kilometers" };
        const dist = turf.distance(from, to, options).toFixed(2);
        setDistance(dist);
        // setUserLocation(dist);
      }
    } else {
      alert("No results founds...");
    }
  };
  function RoutinMachine() {
    const map = useMap();

    useEffect(() => {
      if (!map) return;

      // marker
      const marker = L.marker([28.2380, 83.9956]).addTo(map);

      // Clear old routes if any
      map.eachLayer((layer) => {
        if (layer instanceof L.Routing.Control) {
          map.removeControl(layer);
        }
      });
      //Routing
      const routingControl = L.Routing.control({
        waypoints: [
          L.latLng(13.0827, 80.2707), // Chennai
          L.latLng(12.9716, 77.5946)  // Bangalore
        ],
        routeWhileDragging: true,
        showAlternatives: true,
        altLineOptions: {
          styles: [{ color: "green", opacity: 0.7, weight: 4 }]
        }
      }).on('routesfound', function (e) {
        console.log(e)
        e.routes[0].coordinates.forEach(function(coord, index) {
          setTimeout(() => {
            marker.setLatLng([coord.lat, coord.lng])
            // routingControl
          }, 100 * index);
        })
      }).addTo(map);
      return () => map.removeControl(routingControl);
    }, [map]);
    return null
  }
  // const handleMapClick = (e) => {
  //   const { lat, lng } = e.latlng;
  //   setMarkers([...markers, { lat, lng }]);
  // };
  return (
    <div style={{ height: "100vh", width: "100%" }}>
      {/* Search bar */}
      <div style={{ position: "absolute", top: 10, left: 10, zIndex: 1000 }}>
        <input
          type="text"
          placeholder="Search location..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={{ padding: "8px", width: "250px" }}
        />
        <button onClick={handleSearch}
          style={{ padding: "8px", marginLeft: "5px" }}
        >
          Search
        </button>
        {distance && (
          <p style={{ background: "white", padding: "5px", marginTop: "5px" }}>
            Distance: {distance} km
          </p>
        )}

      </div>
      <div className='direction'>
        <div className=''>
          <CloseIcon />
          {/* <button>jio</button> */}
        </div>
        <div className='iconDistance'>
          <div className='icons'>
            <PanoramaFishEyeIcon fontSize='small' />
            <MoreVertIcon fontSize='small' />
            <LocationOnIcon fontSize='small' />
          </div>
          <div className='distance'>
            <input
              type="text"
              placeholder="Search location..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ padding: "8px", width: "250px", marginTop: "-30px" }}
            />
            <br />
            <input
              type="text"
              placeholder="Search location..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ padding: "8px", width: "250px", marginTop: "10px" }}
            />
            <button onClick={handleSearch}
              style={{ padding: "8px", marginLeft: "5px" }}
            >
              Search
            </button>
          </div>
        </div>
      </div>
      {/* <Tooltip title="Add" placement="left">
        <Button>left</Button>
      </Tooltip> */}
      <Tooltip title="Direction" placement="left" arrow >
        <IconButton style={{
          position: "absolute",
          zIndex: 1000,
          backgroundColor: "white",
          padding: "5px",
          borderRadius: "5px",
          right: 10,
          bottom: 135,
          cursor: "pointer",
          boxShadow: "0 2px 6px rgba(0,0,0,0.3)",
        }} >
          <DirectionsIcon className='icon' />
        </IconButton>
      </Tooltip>
      {/* Buttons */}
      <div className="p-2 flex gap-2 "
        style={{ position: "absolute", top: 20, left: 400, zIndex: 1000 }}
      >
        <button
          onClick={() => fetchPOI("restaurant")}
          className="bg-green-500 text-white px-4 py-2 rounded"
        >
          Show Restaurants
        </button>
        <button
          onClick={() => fetchPOI("hotel")}
          className="bg-blue-500 text-white px-4 py-2 rounded"
        >
          Show Hotels
        </button>
        <button
          onClick={() => fetchPOI("fuel")}
          className="bg-orange-500 text-white px-4 py-2 rounded"
        >
          Show Petrol Bunks
        </button>
      </div>
      {/* {userLocation && ( */}
      <MapContainer
        // center={[13.0837, 80.2702]}// default chennai
        // center={[12.9716, 77.5946]} // Default: Bangalore
        center={userLocation}
        zoom={12}
        style={{ height: "100%", width: "100%" }}
        zoomControl={false} // disable default top-left control

      // onClick={handleMapClick}
      >
        {/* OpenStreetMap Tiles */}
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        // attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />

        {/* <GpsNotFixedIcon/>  */}
        <ZoomControl position="bottomright" />

        {/* // ✅ Show User Location */}
        {!success ? (
          <Marker position={userLocation}>
            <Popup>
              <b>You are here</b>
            </Popup>
            <GpsButton setUser={setUserLocation} setSuccess={setSuccess} />
          </Marker>
        ):""}
        {/* <RoutinMachine /> */}
        

        {/* Show markers */}
        {markers.map((marker, index) => (
          <Marker key={index} position={[marker.lat, marker.lng]}>
            <Popup>
              Latitude: {marker.lat.toFixed(4)}, Longitude:{" "}
              {marker.lng.toFixed(4)},{marker.display_name}
              <br />
              {
                // success
                userLocation
                  ? `${getDistance(
                    userLocation[0],
                    userLocation[1],
                    marker.lat,
                    marker.lng
                  )} km away`
                  : ""}

            </Popup>
            {/* <Popup></Popup> */}

          </Marker>
        ))}

        {/* Draw line if 2 markers */}
        {markers.length === 2 && (
          <Polyline
            positions={[
              [markers[0].lat, markers[0].lng],
              [markers[1].lat, markers[1].lng],
            ]}
            color="blue"
          />
        )}
        {/* Fly to last searched location */}
        {markers.length > 0 && (
          <FlyToLocation
            position={
              [markers[markers.length - 1].lat,
              markers[markers.length - 1].lng]}
          />
        )}
      </MapContainer>
      {/* )} */}
    </div>
  );
}

