import { useState, useEffect } from "react";

// returns the current hash location in a normalized form
// (excluding the leading '#' symbol)
const currentLocation = () => {
    return window.location.hash.replace(/^#/, "") || "/";
};

export const useHashLocation = (): [string, (to: string) => void] => {
    const [loc, setLoc] = useState(currentLocation());

    useEffect(() => {
        const handler = () => setLoc(currentLocation());

        // subscribe on hash changes
        window.addEventListener("hashchange", handler);
        return () => window.removeEventListener("hashchange", handler);
    }, []);

    const navigate = (to: string) => {
        window.location.hash = to;
    };

    return [loc, navigate];
};
