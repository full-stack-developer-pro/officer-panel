import React, { useEffect, useRef, useState } from "react";
import io from "socket.io-client";
import DataService from "../services/data.service";

const SOCKET_SERVER_URL = "https://sbgbackend.ingenioushitech.site/";

const LocationTracker = () => {
    const socketRef = useRef(null);
    const intervalRef = useRef(null);
    const [isTracking, setIsTracking] = useState(false);

    const checkSessionAndTrack = async () => {
        const userIdStr = localStorage.getItem("userId");
        const storedClientData = JSON.parse(localStorage.getItem("wTestI"));
        const siteId = storedClientData?.testI;

        if (!userIdStr || !siteId) {
            stopTracking();
            return;
        }

        let userId = userIdStr;
        try { userId = JSON.parse(userIdStr); } catch (e) { userId = userIdStr; }

        try {
            const res = await DataService.getSessionStatus(userId, siteId);
            if (res.data.success && res.data.hasActiveSession) {
                const lastClockType = res.data.data.lastClockType;
                if (["start-shift", "end-lunch", "end-break"].includes(lastClockType)) {
                    startTracking(userId);
                } else {
                    stopTracking();
                }
            } else {
                stopTracking();
            }
        } catch (error) {
            console.error("Error checking session status:", error);
            stopTracking();
        }
    };

    const startTracking = (officerId) => {
        if (isTracking) return;

        console.log("📍 LocationTracker starting standalone tracking for:", officerId);

        if (!socketRef.current) {
            socketRef.current = io(SOCKET_SERVER_URL, {
                transports: ["websocket", "polling"],
                reconnection: true,
            });

            socketRef.current.on("connect", () => {
                console.log("🔌 Location Socket Connected:", socketRef.current.id);
                socketRef.current.emit("officer-join", officerId);
            });
        } else if (!socketRef.current.connected) {
            socketRef.current.connect();
        }

        setIsTracking(true);
        if (intervalRef.current) clearInterval(intervalRef.current);

        sendLocationUpdate(officerId);
        intervalRef.current = setInterval(() => {
            sendLocationUpdate(officerId);
        }, 5000);
    };

    const stopTracking = () => {
        setIsTracking(false);
        if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
        }
        if (socketRef.current) {
            socketRef.current.disconnect();
            socketRef.current = null;
        }
    };

    const sendLocationUpdate = (officerId) => {
        if (!navigator.geolocation) return;

        navigator.geolocation.getCurrentPosition(
            (position) => {
                const { latitude, longitude, accuracy } = position.coords;

                if (socketRef.current && socketRef.current.connected) {
                    const locationData = {
                        officerId: officerId,
                        latitude: latitude,
                        longitude: longitude,
                        timestamp: new Date().toISOString(),
                        accuracy: accuracy,
                    };
                    socketRef.current.emit("update-location", locationData);
                }
            },
            (error) => {
                console.error("Error getting location:", error);
            },
            {
                enableHighAccuracy: true,
                timeout: 5000,
                maximumAge: 0,
            }
        );
    };

    useEffect(() => {
        checkSessionAndTrack();
        const handleSessionChange = () => {
            checkSessionAndTrack();
        };
        window.addEventListener("session-change", handleSessionChange);
        return () => {
            window.removeEventListener("session-change", handleSessionChange);
            stopTracking();
        };
    }, []);

    return null;
};

export default LocationTracker;
