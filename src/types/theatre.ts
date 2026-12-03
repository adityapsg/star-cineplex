export interface Theatre {
    id: number;
    name: string;
    location: string;
    screens: number;
}

// Legacy type retained so the unused static theatres.ts file still compiles.
// Phase 3 pages now use backend Show records instead of this local structure.
export interface ShowTime {
    id: number;
    time: string;
    price: number;
}
