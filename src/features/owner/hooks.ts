import { useMutation, useQuery } from "@tanstack/react-query";
import {
    ensureOwner,
    getMyRestaurants,
    createRestaurant,
    getMyDishes,
    createDish,
    type CreateRestaurantInput,
    type CreateDishInput,
} from "./api";
import { queryClient } from "../../lib/queryClient";

export const qk = {
    ownerEnsured: ["owner","ensured"] as const,
    restaurants:  ["owner","restaurants"] as const,
    dishes:       ["owner","dishes"] as const,
};


export function useEnsureOwner() {
    return useMutation({
        mutationFn: ensureOwner,
        onSuccess: () => queryClient.setQueryData(qk.ownerEnsured, true),
    });
}

export function useMyRestaurants() {
    return useQuery({
        queryKey: qk.restaurants,
        queryFn: getMyRestaurants,
    });
}

export function useCreateRestaurant() {
    return useMutation({
        mutationFn: (input: CreateRestaurantInput) => createRestaurant(input),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: qk.restaurants });
        },
    });
}

export function useMyDishes() {
    return useQuery({
        queryKey: qk.dishes,
        queryFn: getMyDishes,
    });
}

export function useCreateDish() {
    return useMutation({
        mutationFn: (input: CreateDishInput) => createDish(input),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: qk.dishes });
        },
    });
}
