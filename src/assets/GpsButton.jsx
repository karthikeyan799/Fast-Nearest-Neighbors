import IconButton from '@mui/material/IconButton';
import React, { useState } from 'react'
import { useMap } from 'react-leaflet';
import GpsNotFixedIcon from '@mui/icons-material/GpsNotFixed';
import GpsFixedIcon from '@mui/icons-material/GpsFixed';
import Tooltip from '@mui/material/Tooltip';
// const success=true;
export default function GpsButton({ setUser, setSuccess }) {
    // const [success, setSuccess] = useState(false);
    // const [userLocation, setUserLocation] = useState(null);
    const map = useMap();
    // useEffect(() => {
    const findLocation = () => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition((pos) => {
                const newMap = [pos.coords.latitude, pos.coords.longitude];
                setUser(newMap);
                // setUserLocation([pos.coords.latitude, pos.coords.longitude]);
                map.flyTo(newMap, 15);
                setSuccess(true);
                // return true;
            },
                () => {
                    alert("Could not get location. Showing default location.");
                    setSuccess(false);
                    // setUserLocation([12.9716, 77.5946]); // Bangalore fallback
                }
            )
        }
    };
    return (
        <>
            {/* {setUser ? ( */}
            {/* {setSuccess ? ( */}
            <Tooltip title="Location" placement="left" arrow >
                <IconButton
                    onClick={findLocation}
                    style={{
                        position: "absolute",
                        bottom: 95,
                        right: 10,
                        cursor: "pointer",
                        padding: "4px",
                        borderRadius: "5px",
                        zIndex: 1000,
                        background: "white",
                        boxShadow: "0 2px 6px rgba(0,0,0,0.3)",
                    }}
                >
                    <GpsNotFixedIcon />
                </IconButton>
            </Tooltip>
            {/* ) : ( <IconButton
                    // onClick={findLocation}
                    style={{
                        position: "absolute",
                        bottom: 95,
                        right: 10,
                        cursor: "pointer",
                        padding: "4px",
                        borderRadius: "5px",
                        zIndex: 1000,
                        background: "white",
                        boxShadow: "0 2px 6px rgba(0,0,0,0.3)",
                    }}
                >
                    <GpsFixedIcon />
                </IconButton>)} */}
        </>
    );
    // }, []);
}