// App.tsx
import { Routes, Route, Navigate } from 'react-router-dom';
import HomeLanding from './HomeLanding';
import OwnerRoute from './owner/OwnerRoute';
import OwnerApp from './owner/OwnerApp';
import AuthLanding from './owner/AuthLanding';
import CreateRestaurantPage from './owner/CreateRestaurantPage';
import RestaurantDetailsPage from './owner/RestaurantDetailsPage';
import CreateDishPage from './owner/CreateDishPage';
import OwnerMenuPage from './owner/OwnerMenuPage';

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

            <Route
                path="/owner/restaurants/:id"
                element={
                    <OwnerRoute>
                        <RestaurantDetailsPage />
                    </OwnerRoute>
                }
            />

            <Route
                path="/owner/restaurants/:id/menu"
                element={
                    <OwnerRoute>
                        <OwnerMenuPage />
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
            <Route path="/owner/restaurants/:id/menu" element={<OwnerMenuPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
}
