export type CategoryId = "poop" | "coffee" | "vending" | "chill" | "charging" | "water" | "food";

export interface Category {
  id: CategoryId;
  name: string;
  tagline: string;
  emoji: string;
}

export const CATEGORIES: Category[] = [
  { id: "poop", name: "Chill Poop Spots", tagline: "Quiet thrones, minimal foot traffic", emoji: "🚽" },
  { id: "coffee", name: "Coffee Machines", tagline: "Liquid motivation, 1 € a shot", emoji: "☕" },
  { id: "vending", name: "Vending Machines", tagline: "Dinner of champions", emoji: "🍫" },
  { id: "chill", name: "Chill Spots", tagline: "Hide from your responsibilities", emoji: "🛋️" },
  { id: "charging", name: "Charging Stations", tagline: "Revive your 2% battery", emoji: "🔌" },
  { id: "water", name: "Water Fountains", tagline: "Hydrate or diedrate", emoji: "💧" },
  { id: "food", name: "Food Spots", tagline: "Fuel beyond instant noodles", emoji: "🍜" },
];

export interface CampusLocation {
  id: string;
  name: string;
  category: CategoryId;
  description: string;
  building: string;
  floor: string;
  coordinates: [number, number];
  rating: number;
}

// Sample campus centred around a generic university quad.
export const CAMPUS_CENTER: [number, number] = [52.4558, 13.2972];

export const LOCATIONS: CampusLocation[] = [
  { id: "1", name: "The Secret Basement Throne", category: "poop", description: "Nobody knows it exists. Pristine, silent, and the hand dryer actually works.", building: "Library", floor: "B1", coordinates: [52.4562, 13.2965], rating: 4.8 },
  { id: "2", name: "Physics Wing Hideaway", category: "poop", description: "Physicists are too busy to poop. Your privacy is guaranteed by the laws of nature.", building: "Physics Building", floor: "3", coordinates: [52.4549, 13.2991], rating: 4.5 },
  { id: "3", name: "Admin Executive Suite", category: "poop", description: "Fancy soap. Mild risk of meeting the dean.", building: "Administration", floor: "2", coordinates: [52.4571, 13.2982], rating: 4.2 },
  { id: "4", name: "Espresso of Last Resort", category: "coffee", description: "Tastes like regret but works like a defibrillator. Peak queue at 8:55.", building: "Main Hall", floor: "G", coordinates: [52.4556, 13.2978], rating: 3.4 },
  { id: "5", name: "The Good Machine", category: "coffee", description: "Fresh beans, real milk. Guard this knowledge with your life.", building: "Computer Science", floor: "1", coordinates: [52.4544, 13.2958], rating: 4.7 },
  { id: "6", name: "Snack Tower 3000", category: "vending", description: "Eats coins 30% of the time. Hit the left side gently.", building: "Main Hall", floor: "1", coordinates: [52.4559, 13.2985], rating: 3.1 },
  { id: "7", name: "Midnight Crisps Dispenser", category: "vending", description: "The only thing open during exam season at 2am.", building: "Library", floor: "G", coordinates: [52.4565, 13.2959], rating: 4.0 },
  { id: "8", name: "The Nap Pods", category: "chill", description: "Beanbags behind the plant wall. Officially a 'study zone'.", building: "Student Union", floor: "2", coordinates: [52.4552, 13.2949], rating: 4.9 },
  { id: "9", name: "Rooftop Garden", category: "chill", description: "Sunsets, pigeons and existential thoughts. Bring a jacket.", building: "Chemistry", floor: "Roof", coordinates: [52.4540, 13.2979], rating: 4.6 },
  { id: "10", name: "Window Seat Power Row", category: "charging", description: "12 sockets, only 3 work. Arrive early or bring an adapter.", building: "Library", floor: "2", coordinates: [52.4567, 13.2971], rating: 3.8 },
  { id: "11", name: "Lecture Hall A Wall Outlets", category: "charging", description: "Sit in the back row. Strategic and charged.", building: "Lecture Hall A", floor: "G", coordinates: [52.4547, 13.2968], rating: 4.1 },
  { id: "12", name: "The Ice Cold One", category: "water", description: "Coldest water on campus. Bottle-filler included.", building: "Sports Centre", floor: "G", coordinates: [52.4575, 13.2955], rating: 4.8 },
  { id: "13", name: "Lukewarm Lisa", category: "water", description: "Pressure is weak, but she tries her best.", building: "Humanities", floor: "1", coordinates: [52.4553, 13.3002], rating: 2.9 },
  { id: "14", name: "Mensa Central", category: "food", description: "Mystery Monday is a gamble. Fries are always a safe bet.", building: "Cafeteria", floor: "G", coordinates: [52.4560, 13.2995], rating: 3.7 },
  { id: "15", name: "Falafel Guy", category: "food", description: "Cash only, zero wait, infinite love.", building: "North Gate", floor: "Outside", coordinates: [52.4580, 13.2975], rating: 4.9 },
];
