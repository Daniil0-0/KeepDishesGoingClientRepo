// App.tsx
import { useEffect, useRef } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { useKeycloak } from "@react-keycloak/web";
import HomeLanding from "./HomeLanding";
import OwnerRoute from "./owner/OwnerRoute";
import OwnerApp from "./owner/OwnerApp";
import AuthLanding from "./owner/AuthLanding";
import CreateRestaurantPage from "./owner/CreateRestaurantPage";
import RestaurantDetailsPage from "./owner/RestaurantDetailsPage";
import CreateDishPage from "./owner/CreateDishPage";
import OwnerMenuPage from "./owner/OwnerMenuPage";

export default function App() {
    const { keycloak, initialized } = useKeycloak();
    const ensuredRef = useRef(false); // ensure we only call once per page load

    useEffect(() => {
        if (!initialized || !keycloak?.authenticated) return;
        if (ensuredRef.current) return;

        (async () => {
            try {
                // make sure we have a fresh token
                await keycloak.updateToken(10);
                const token = keycloak.token;
                if (!token) return;

                // call your backend to ensure Owner exists
                const res = await fetch("/api/owners/me/ensure", {
                    method: "POST",
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json",
                    },
                    body: "{}", // endpoint accepts empty body
                });

                if (res.ok) {
                    ensuredRef.current = true;
                } else {
                    // optional: log for debugging
                    // console.warn("ensureOwner failed", res.status, await res.text());
                }
            } catch (e) {
                // optional: console.error("ensureOwner error", e);
            }
        })();
    }, [initialized, keycloak]);

    return (
        <Routes>
            <Route path="/" element={<HomeLanding />} />
            <Route path="/start-owner" element={<AuthLanding />} />

            <Route
                path="/owner/create-restaurant"
                element={
                    <OwnerRoute>
                        <CreateRestaurantPage />
                    </OwnerRoute>
                }
            />

            {/* Menu by owner id */}
            <Route
                path="/owner/:id/menu"
                element={
                    <OwnerRoute>
                        <OwnerMenuPage />
                    </OwnerRoute>
                }
            />

            <Route
                path="/owner/restaurants/:id"
                element={
                    <OwnerRoute>
                        <RestaurantDetailsPage />
                    </OwnerRoute>
                }
            />

            <Route
                path="/owner/restaurants/:id/dishes/new"
                element={
                    <OwnerRoute>
                        <CreateDishPage />
                    </OwnerRoute>
                }
            />

            <Route
                path="/owner/*"
                element={
                    <OwnerRoute>
                        <OwnerApp />
                    </OwnerRoute>
                }
            />

            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
}
