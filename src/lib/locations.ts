import { Candy, Coffee, Droplet, PlugZap, Sofa, Toilet, Utensils, type LucideIcon } from "lucide-react";

export type CategoryId = "poop" | "coffee" | "vending" | "chill" | "charging" | "water" | "food";

export interface Category {
  id: CategoryId;
  name: string;
  tagline: string;
  icon: LucideIcon;
}

export const CATEGORIES: Category[] = [
  { id: "poop", name: "Chill Poop Spots", tagline: "", icon: Toilet },
  { id: "coffee", name: "Coffee Machines", tagline: "Prices start from 0,50 €", icon: Coffee },
  { id: "vending", name: "Vending Machines", tagline: "", icon: Candy },
  { id: "chill", name: "Chill Spots", tagline: "Hide from your responsibilities", icon: Sofa },
  { id: "charging", name: "Charging Stations", tagline: "", icon: PlugZap },
  { id: "water", name: "Water Fountains", tagline: "", icon: Droplet },
  { id: "food", name: "Food Spots", tagline: "", icon: Utensils },
];

export const categoryById = (id: CategoryId) => CATEGORIES.find((c) => c.id === id) ?? { id: "poop" as const, name: "Chill Poop Spots", tagline: "", icon: Toilet };

/** Mirrors the future Supabase `locations` table (snake_case columns map 1:1). */
export interface CampusLocation {
  id: string;
  name: string;
  category: CategoryId;
  description: string;
  building: string;
  floor: string;
  coordinates: [number, number];
  rating: number;
  upvotes?: number;
  /** Toilets only: is there toilet paper / are tampons available? */
  toiletPaper?: boolean | undefined;
  tampons?: boolean | undefined;
}

export type LocationInput = Omit<CampusLocation, "id" | "rating"> & { rating?: number };

// Campus de Beaulieu, Université de Rennes
export const CAMPUS_CENTER: [number, number] = [48.1158, -1.6385];

export const SEED_LOCATIONS: CampusLocation[] = [
  { id: "s1", name: "BU Sciences Basement Throne", category: "poop", description: "Nobody goes downstairs. Pristine, silent, and the hand dryer actually works.", building: "BU Sciences", floor: "-1", coordinates: [48.1164, -1.6392], rating: 4.8 },
  { id: "s2", name: "ISTIC Hideaway", category: "poop", description: "Coders are too busy debugging to poop. Privacy guaranteed.", building: "Bât. 12D (ISTIC)", floor: "2", coordinates: [48.1153, -1.6402], rating: 4.5 },
  { id: "s3", name: "Physics Wing Loo", category: "poop", description: "Obeys the laws of thermodynamics: always slightly too cold.", building: "Bât. 11A", floor: "1", coordinates: [48.1146, -1.6372], rating: 4.0 },
  { id: "s4", name: "Espresso of Last Resort", category: "coffee", description: "Tastes like regret, works like a defibrillator. Queue peaks at 7:55.", building: "Bât. 2A", floor: "RDC", coordinates: [48.1170, -1.6368], rating: 3.4 },
  { id: "s5", name: "The Good Machine", category: "coffee", description: "Real milk, decent beans. Guard this knowledge with your life.", building: "Bât. 12D (ISTIC)", floor: "RDC", coordinates: [48.1150, -1.6398], rating: 4.7 },
  { id: "s6", name: "Snack Tower 3000", category: "vending", description: "Eats coins 30% of the time. Hit the left side gently.", building: "Bât. 10B", floor: "RDC", coordinates: [48.1160, -1.6360], rating: 3.1 },
  { id: "s7", name: "Exam Season Crisps", category: "vending", description: "The only thing open at the BU during révisions.", building: "BU Sciences", floor: "RDC", coordinates: [48.1166, -1.6386], rating: 4.0 },
  { id: "s8", name: "Lawn by the Pond", category: "chill", description: "Sun, ducks and existential thoughts between TDs.", building: "Outdoors", floor: "—", coordinates: [48.1140, -1.6385], rating: 4.9 },
  { id: "s9", name: "Diapason Lounge", category: "chill", description: "Comfy seats, concerts sometimes, naps always.", building: "Le Diapason", floor: "RDC", coordinates: [48.1175, -1.6380], rating: 4.6 },
  { id: "s10", name: "BU Window Power Row", category: "charging", description: "12 sockets, only 3 work. Arrive early or bring a multiplug.", building: "BU Sciences", floor: "1", coordinates: [48.1162, -1.6380], rating: 3.8 },
  { id: "s11", name: "Amphi Back Row Outlets", category: "charging", description: "Sit in the back. Strategic and charged.", building: "Bât. 2A", floor: "RDC", coordinates: [48.1168, -1.6373], rating: 4.1 },
  { id: "s12", name: "The Ice Cold One", category: "water", description: "Coldest water on campus, bottle-filler included.", building: "SIUAPS Gym", floor: "RDC", coordinates: [48.1180, -1.6405], rating: 4.8 },
  { id: "s13", name: "Lukewarm Lisa", category: "water", description: "Pressure is weak, but she tries her best.", building: "Bât. 14B", floor: "1", coordinates: [48.1147, -1.6355], rating: 2.9 },
  { id: "s14", name: "Resto U Le Métronome", category: "food", description: "Menu à 3,30 €. Mystery Monday is a gamble; frites are a safe bet.", building: "Resto U", floor: "RDC", coordinates: [48.1178, -1.6365], rating: 3.7 },
  { id: "s15", name: "Food Truck Corner", category: "food", description: "Galette-saucisse diplomacy. Cash and card.", building: "Outdoors", floor: "—", coordinates: [48.1156, -1.6415], rating: 4.9 },
];
