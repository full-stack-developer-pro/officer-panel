import React, { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import DataService from "../services/data.service";

const SOCKET_URL = "https://sbgbackend.ingenioushitech.site/";

const LocationTracker = () => {
    const socketRef = useRef(null);
    const intervalRef = useRef(null);
    const [isTracking, setIsTracking] = useState(false);
    const userId = JSON.parse(localStorage.getItem("userId"));
    const storedClientData = JSON.parse(localStorage.getItem("wTestI"));
    const siteId = storedClientData?.testI;
    const checkSessionAndTrack = async () => {
        const storedUserId = JSON.parse(localStorage.getItem("userId"));
        if (!storedUserId) {
            stopTracking();
            return;
        }

        try {
            const res = await DataService.getSessionStatus(storedUserId, siteId);
            if (res.data.success && res.data.hasActiveSession) {
                const lastClockType = res.data.data.lastClockType;
                if (["start-shift", "end-lunch", "end-break"].includes(lastClockType)) {
                    startTracking(storedUserId);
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
        if (!socketRef.current) {
            socketRef.current = io(SOCKET_URL, {
                transports: ["websocket", "polling"],
                reconnection: true,
            });
            socketRef.current.on("connect", () => {
                socketRef.current.emit("officer-join", officerId);
            });
            socketRef.current.on("disconnect", () => {
            });
        } else if (!socketRef.current.connected) {
            socketRef.current.connect();
            socketRef.current.emit("officer-join", officerId);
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
