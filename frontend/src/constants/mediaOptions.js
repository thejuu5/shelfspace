export const STATUS_VALUES = ["Wishlist", "In Progress", "Finished"];
export const CONDITION_VALUES = ["New", "Like New", "Good", "Fair", "Worn"];
export const MEDIA_TYPES = ["Book", "Movie", "Video Game", "Tabletop Game"];

export const BOOK_FORMATS = [
  "Hardcover",
  "Paperback",
  "Mass Market Paperback",
  "Audiobook (CD)",
];

export const MOVIE_FORMATS = ["DVD", "Blu-ray", "4K UHD", "VHS"];
export const MOVIE_RATINGS = ["G", "PG", "PG-13", "R", "NC-17", "Not Rated"];
export const MOVIE_GENRES = [
  "Action",
  "Adventure",
  "Animation",
  "Comedy",
  "Crime",
  "Documentary",
  "Drama",
  "Family",
  "Fantasy",
  "Horror",
  "Musical",
  "Mystery",
  "Romance",
  "Sci-Fi",
  "Thriller",
  "War",
  "Western",
];

export const VG_ESRB = ["E", "E10+", "T", "M"];
export const VG_GENRES = [
  "Action",
  "Adventure",
  "Fighting",
  "Platformer",
  "Puzzle",
  "Racing",
  "Roguelike",
  "RPG",
  "Shooter",
  "Simulation",
  "Sports",
  "Strategy",
  "Survival Horror",
];

export const TG_AGE_RATINGS = ["6+", "8+", "10+", "12+", "14+", "18+"];
export const TG_PLAYTIMES = [15, 30, 45, 60, 90, 120, 180];
export const TG_GENRES = [
  "Area Control",
  "Cooperative",
  "Deck-Building",
  "Legacy",
  "Party",
  "Roll-and-Write",
  "Social Deduction",
  "Strategy",
  "Tabletop RPG",
  "Trivia",
  "Wargame",
  "Worker Placement",
];

// Games use friendlier wording for the same three stored statuses.
const STATUS_LABELS_BY_TYPE = {
  "Video Game": {
    Wishlist: "Wishlist",
    "In Progress": "Currently playing",
    Finished: "Finished",
  },
  "Tabletop Game": {
    Wishlist: "Wishlist",
    "In Progress": "Currently playing",
    Finished: "Played",
  },
};

export function statusLabel(mediaType, status) {
  return STATUS_LABELS_BY_TYPE[mediaType]?.[status] || status;
}
