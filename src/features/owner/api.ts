// src/features/owner/api.ts
import { api } from "../../lib/api";

// ---- Types you already use in pages (trimmed to what's referenced) ----
export type DayKey =
    | "MONDAY" | "TUESDAY" | "WEDNESDAY" | "THURSDAY"
    | "FRIDAY" | "SATURDAY" | "SUNDAY";

export type OpeningInterval = { open: string; close: string };
export type DailyOpeningHoursResponse = {
    day: DayKey; closed: boolean; intervals: OpeningInterval[];
};

export type RestaurantResponse = {
    id: string;
    name: string;
    street: string;
    number: string;
    city: string;
    zip: string;
    phone: string | null;
    email: string | null;
    website: string | null;
    openingHours: DailyOpeningHoursResponse[];
};

export type DishResponse = {
    id: string;
    name: string;
    type: string;
    tags: string[] | Record<string, string> | null;
    description: string | null;
    price: number;
};

// ---- API calls ----
export async function ensureOwner(): Promise<void> {
    await api.post(`/owners/me/ensure`);
}

export async function getMyRestaurants(): Promise<RestaurantResponse[]> {
    const { data } = await api.get<RestaurantResponse[]>(`/restaurants/me`);
    return data;
}

export type CreateRestaurantInput = {
    name: string;
    street: string;
    number: string;
    city: string;
    zip: string;
    phone?: string | null;
    email?: string | null;
    website?: string | null;
    openingHours: Array<{
        day: DayKey;
        closed: boolean;
        intervals: OpeningInterval[];
    }>;
};

export async function createRestaurant(input: CreateRestaurantInput) {
    const { data } = await api.post<RestaurantResponse>(`/restaurants`, input);
    return data;
}

export async function getMyDishes(): Promise<DishResponse[]> {
    const { data } = await api.get<DishResponse[]>(`/owners/me/dishes`);
    return data;
}

export type CreateDishInput = {
    name: string;
    type: string;
    tags?: string[] | Record<string, string> | null;
    description?: string | null;
    price: number;
    restaurantId: string;
};

export async function createDish(input: CreateDishInput) {
    const { data } = await api.post<DishResponse>(`/dishes`, input);
    return data;
}
