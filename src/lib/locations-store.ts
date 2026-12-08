import { useCallback, useEffect, useState } from "react";
import { SEED_LOCATIONS, type CampusLocation, type LocationInput } from "./locations";

/**
 * Storage boundary. Swap LocalLocationRepository for a Supabase-backed
 * implementation later; the UI only talks to this interface.
 */
export interface LocationRepository {
  list(): Promise<CampusLocation[]>;
  create(input: LocationInput): Promise<CampusLocation>;
  update(id: string, input: LocationInput): Promise<CampusLocation>;
  remove(id: string): Promise<void>;
}

const KEY = "beaulieu-spots:locations:v1";

class LocalLocationRepository implements LocationRepository {
  private read(): CampusLocation[] {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) {
      this.write(SEED_LOCATIONS);
      return SEED_LOCATIONS;
    }
    try {
      return JSON.parse(raw) as CampusLocation[];
    } catch {
      return SEED_LOCATIONS;
    }
  }
  private write(all: CampusLocation[]) {
    window.localStorage.setItem(KEY, JSON.stringify(all));
  }
  async list() {
    return this.read();
  }
  async create(input: LocationInput) {
    const loc: CampusLocation = { rating: 0, ...input, id: crypto.randomUUID() };
    this.write([...this.read(), loc]);
    return loc;
  }
  async update(id: string, input: LocationInput) {
    const all = this.read();
    const prev = all.find((l) => l.id === id);
    if (!prev) throw new Error("Location not found");
    const next = { ...prev, ...input };
    this.write(all.map((l) => (l.id === id ? next : l)));
    return next;
  }
  async remove(id: string) {
    this.write(this.read().filter((l) => l.id !== id));
  }
}

export const locationRepository: LocationRepository = new LocalLocationRepository();

export function useLocations() {
  // Start empty and load from storage, so seed pins never flash over saved edits.
  const [locations, setLocations] = useState<CampusLocation[]>([]);
  useEffect(() => {
    void locationRepository.list().then(setLocations);
  }, []);
  const create = useCallback(async (i: LocationInput) => {
    const l = await locationRepository.create(i);
    setLocations((p) => [...p, l]);
    return l;
  }, []);
  const update = useCallback(async (id: string, i: LocationInput) => {
    const l = await locationRepository.update(id, i);
    setLocations((p) => p.map((x) => (x.id === id ? l : x)));
    return l;
  }, []);
  const remove = useCallback(async (id: string) => {
    await locationRepository.remove(id);
    setLocations((p) => p.filter((x) => x.id !== id));
  }, []);
  return { locations, create, update, remove };
}
