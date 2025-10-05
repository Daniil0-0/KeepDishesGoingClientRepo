// App.tsx
import { Routes, Route, Navigate } from 'react-router-dom';
import HomeLanding from './HomeLanding';
import OwnerRoute from './owner/OwnerRoute';
import OwnerApp from './owner/OwnerApp';
import AuthLanding from './owner/AuthLanding';
import CreateRestaurantPage from './owner/CreateRestaurantPage';
import RestaurantDetailsPage from "./owner/RestaurantDetailsPage.tsx";

export default function App() {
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

            <Route
                path="/owner/*"
                element={
                    <OwnerRoute>
                        <OwnerApp />
                    </OwnerRoute>
                }
            />
         d
            <Route path="/owner/restaurants/:id" element={<RestaurantDetailsPage />} />

            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
}
