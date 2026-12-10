import type { CategoryId } from "./locations";

export type Lang = "en" | "fr";

const dict = {
  en: {
    allLocations: "All locations", showAll: "Show me everything", categories: "Categories",
    nCategories: (n: number) => `${n} categor${n > 1 ? "ies" : "y"}`, spots: "spots",
    footer: "Unofficial. Created and maintained by students.", adminMode: "Admin mode", exitAdmin: "Exit admin mode",
    tapToAdd: "Tap the map to add a spot", directions: "Directions", findingRoute: "Finding route…",
    walk: "walk", to: "to", toiletPaper: "Toilet paper", tampons: "Tampons", newSpot: "New", stillStocked: "Still stocked", outOfPaper: "Out of paper", lastConfirmed: (s: boolean, ago: string) => `${s ? "Stocked" : "No paper"} · confirmed ${ago} by a student`, noReports: "No paper reports yet", legit: "This spot is legit", mostLegit: "Most legit", fromYou: "from you",
    edit: "Edit", delete: "Delete", confirmDelete: (n: string) => `Delete "${n}"?`,
    noGps: "Location isn't supported on this device.", allowGps: "Allow location access to see where you are.",
    noRoute: "The walking route service could not find a path. Please try again.",
    gpsUnavailable: "Could not get your GPS position. Turn on location services and try again.",
    syncError: "Could not save the change online. Please try again.",
    addLocation: "Add location", editLocation: "Edit location", tapToMove: "tap map to move",
    name: "Name", category: "Category", building: "Building", floor: "Floor", description: "Description",
    whyWorth: "Why is it worth it?", saving: "Saving…", saveLocation: "Save location",
    passcodeHint: "Enter the passcode to add and edit spots.", wrongPass: "Wrong passcode.", cancel: "Cancel", unlock: "Unlock",
  },
  fr: {
    allLocations: "Tous les lieux", showAll: "Tout afficher", categories: "Catégories",
    nCategories: (n: number) => `${n} catégorie${n > 1 ? "s" : ""}`, spots: "lieux",
    footer: "Non officiel. Créé et entretenu par des étudiants.", adminMode: "Mode admin", exitAdmin: "Quitter le mode admin",
    tapToAdd: "Touchez la carte pour ajouter un lieu", directions: "Itinéraire", findingRoute: "Calcul de l'itinéraire…",
    walk: "à pied", to: "jusqu'à", toiletPaper: "Papier toilette", tampons: "Tampons", newSpot: "Nouveau", stillStocked: "Encore du papier", outOfPaper: "Plus de papier", lastConfirmed: (s: boolean, ago: string) => `${s ? "Approvisionné" : "Plus de papier"} · confirmé ${ago} par un étudiant`, noReports: "Aucun signalement pour l'instant", legit: "Ce spot est validé", mostLegit: "Le plus validé", fromYou: "de vous",
    edit: "Modifier", delete: "Supprimer", confirmDelete: (n: string) => `Supprimer « ${n} » ?`,
    noGps: "La localisation n'est pas prise en charge sur cet appareil.", allowGps: "Autorisez la localisation pour voir où vous êtes.",
    noRoute: "Le service d’itinéraires n’a pas trouvé de chemin. Réessayez.",
    gpsUnavailable: "Position GPS indisponible. Activez la localisation et réessayez.",
    syncError: "Impossible d’enregistrer en ligne. Réessayez.",
    addLocation: "Ajouter un lieu", editLocation: "Modifier le lieu", tapToMove: "touchez la carte pour déplacer",
    name: "Nom", category: "Catégorie", building: "Bâtiment", floor: "Étage", description: "Description",
    whyWorth: "Pourquoi ça vaut le coup ?", saving: "Enregistrement…", saveLocation: "Enregistrer le lieu",
    passcodeHint: "Entrez le code pour ajouter et modifier des lieux.", wrongPass: "Code incorrect.", cancel: "Annuler", unlock: "Déverrouiller",
  },
};

export type Strings = typeof dict.en;
export const strings = (l: Lang): Strings => dict[l];

const catFr: Record<CategoryId, [string, string]> = {
  poop: ["Toilettes tranquilles", ""],
  coffee: ["Machines à café", "Prix à partir de 0,50 €"],
  vending: ["Distributeurs", ""],
  chill: ["Coins détente", "Fuyez vos responsabilités"],
  charging: ["Bornes de recharge", ""],
  water: ["Fontaines à eau", ""],
  food: ["Restauration", ""],
};
export const catText = (l: Lang, c: { id: CategoryId; name: string; tagline: string }) =>
  l === "fr" ? { name: catFr[c.id][0], tagline: catFr[c.id][1] } : { name: c.name, tagline: c.tagline };
