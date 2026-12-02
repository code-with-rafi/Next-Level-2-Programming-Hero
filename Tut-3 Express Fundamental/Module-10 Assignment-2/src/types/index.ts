export type Role = "attendee" | "organizer";
export const User_Role = {
    attendee : "attendee",
    organizer : "organizer",
} as const;

export type bookStatus = "confirmed" | "cancelled"

export const Book_Statues = {
    confirmed : "confirmed",
    cancelled : "cancelled",
} as const;