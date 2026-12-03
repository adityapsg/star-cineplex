
export interface Movie {
    id: number;
    title: string;
    poster: string;
    banner: string;
    genre: string[];
    duration: string;
    rating: number;
    description: string;
    releaseYear: number;
    status: "now-showing" | "coming-soon";
}
