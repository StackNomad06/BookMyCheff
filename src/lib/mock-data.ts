import {
  Booking,
  Chef,
  Complaint,
  Conversation,
  CuisineType,
  EventType,
  Notification,
  Payment,
  Review,
  Testimonial,
  User,
} from "@/types";
import { avatarImage, coverImage, foodImage } from "./images";
import { initials } from "./utils";

export const CUISINES: { name: CuisineType; emoji: string; count: number }[] = [
  { name: "Italian", emoji: "🍝", count: 128 },
  { name: "French", emoji: "🥐", count: 96 },
  { name: "Japanese", emoji: "🍣", count: 84 },
  { name: "Indian", emoji: "🍛", count: 112 },
  { name: "Mexican", emoji: "🌮", count: 73 },
  { name: "Thai", emoji: "🍜", count: 58 },
  { name: "Mediterranean", emoji: "🥙", count: 67 },
  { name: "American", emoji: "🍔", count: 91 },
  { name: "Chinese", emoji: "🥢", count: 88 },
  { name: "Spanish", emoji: "🥘", count: 45 },
];

export const EVENT_TYPES: { name: EventType; emoji: string; desc: string }[] = [
  { name: "Birthday Party", emoji: "🎂", desc: "Celebrate with a custom menu" },
  { name: "Wedding", emoji: "💍", desc: "Elegant multi-course dining" },
  { name: "Corporate Event", emoji: "💼", desc: "Impress clients & teams" },
  { name: "Family Gathering", emoji: "👨‍👩‍👧‍👦", desc: "Comfort food for loved ones" },
  { name: "Private Dinner", emoji: "🍷", desc: "Intimate fine dining at home" },
];

const CHEF_SEED = [
  { name: "Marco Bellucci", spec: "Italian Fine Dining", cuisines: ["Italian", "Mediterranean"], loc: "New York, NY" },
  { name: "Amélie Laurent", spec: "French Pastry & Cuisine", cuisines: ["French", "Mediterranean"], loc: "San Francisco, CA" },
  { name: "Kenji Tanaka", spec: "Omakase & Sushi", cuisines: ["Japanese"], loc: "Los Angeles, CA" },
  { name: "Priya Sharma", spec: "Modern Indian", cuisines: ["Indian"], loc: "Chicago, IL" },
  { name: "Carlos Mendez", spec: "Authentic Mexican", cuisines: ["Mexican", "Spanish"], loc: "Austin, TX" },
  { name: "Somchai Prasert", spec: "Royal Thai Cuisine", cuisines: ["Thai"], loc: "Seattle, WA" },
  { name: "Isabella Rossi", spec: "Tuscan Farm-to-Table", cuisines: ["Italian"], loc: "Boston, MA" },
  { name: "Jean-Pierre Dubois", spec: "Classic French", cuisines: ["French"], loc: "Miami, FL" },
  { name: "Wei Chen", spec: "Cantonese & Dim Sum", cuisines: ["Chinese"], loc: "Portland, OR" },
  { name: "Sofia Alvarez", spec: "Spanish Tapas", cuisines: ["Spanish", "Mediterranean"], loc: "Denver, CO" },
  { name: "James Whitfield", spec: "Modern American", cuisines: ["American"], loc: "Nashville, TN" },
  { name: "Aditi Verma", spec: "Coastal Indian", cuisines: ["Indian", "Thai"], loc: "San Diego, CA" },
] as const;

const SPECIALTIES = [
  "Handmade Pasta", "Truffle Dishes", "Wine Pairing", "Vegan Options",
  "Molecular Gastronomy", "Live Cooking", "Custom Menus", "Dietary Accommodations",
  "Seasonal Ingredients", "Dessert Artistry", "Grilling & BBQ", "Seafood Mastery",
];

function pick<T>(arr: readonly T[], n: number, offset = 0): T[] {
  const out: T[] = [];
  for (let i = 0; i < n; i++) out.push(arr[(i + offset) % arr.length]);
  return out;
}

export const CHEFS: Chef[] = CHEF_SEED.map((c, i) => {
  const rating = +(4.3 + ((i * 7) % 7) / 10).toFixed(1);
  const startingPrice = 65 + (i % 6) * 20;
  return {
    id: `chef-${i + 1}`,
    name: c.name,
    avatar: avatarImage(i, initials(c.name)),
    coverImage: coverImage(i),
    specialization: c.spec,
    bio: `${c.name} is an award-winning chef with a passion for ${c.spec.toLowerCase()}. With over ${8 + (i % 15)} years crafting unforgettable culinary journeys, ${c.name.split(" ")[0]} blends classic technique with modern creativity to deliver an unforgettable dining experience right at your table.`,
    cuisines: [...c.cuisines] as CuisineType[],
    specialties: pick(SPECIALTIES, 4, i),
    rating,
    reviewCount: 40 + ((i * 13) % 200),
    experienceYears: 8 + (i % 15),
    startingPrice,
    location: c.loc,
    available: i % 4 !== 0,
    featured: i < 6,
    verified: i % 5 !== 0,
    eventTypes: pick(EVENT_TYPES.map((e) => e.name), 3 + (i % 2), i) as EventType[],
    responseTime: `${1 + (i % 3)}h`,
    completedEvents: 120 + ((i * 37) % 400),
    certifications: [
      { id: `cert-${i}-1`, name: "Le Cordon Bleu Diploma", issuer: "Le Cordon Bleu", year: 2012 + (i % 6) },
      { id: `cert-${i}-2`, name: "Food Safety Level 3", issuer: "ServSafe", year: 2020 },
      { id: `cert-${i}-3`, name: "Sommelier Certification", issuer: "Court of Master Sommeliers", year: 2019 },
    ],
    experience: [
      { id: `exp-${i}-1`, role: "Executive Chef", place: "The Grand Bistro", startYear: 2019, description: "Led a team of 15, earning a Michelin recommendation." },
      { id: `exp-${i}-2`, role: "Sous Chef", place: "Maison Étoile", startYear: 2015, endYear: 2019, description: "Developed seasonal tasting menus and managed the kitchen line." },
      { id: `exp-${i}-3`, role: "Chef de Partie", place: "Osteria Fiore", startYear: 2012, endYear: 2015, description: "Specialized in pasta and primi with fresh regional produce." },
    ],
    packages: [
      { id: `pkg-${i}-1`, name: "Essentials", description: "A refined 3-course dinner", pricePerPerson: startingPrice, minGuests: 2, courses: 3, features: ["Menu consultation", "Grocery shopping", "Cooking & serving", "Kitchen cleanup"] },
      { id: `pkg-${i}-2`, name: "Signature", description: "A curated 5-course experience", pricePerPerson: startingPrice + 45, minGuests: 4, courses: 5, popular: true, features: ["Everything in Essentials", "Wine pairing suggestions", "Premium ingredients", "Custom dietary menus", "Plated presentation"] },
      { id: `pkg-${i}-3`, name: "Luxe", description: "The ultimate 7-course tasting", pricePerPerson: startingPrice + 110, minGuests: 6, courses: 7, features: ["Everything in Signature", "Sommelier wine pairing", "Dedicated waitstaff", "Bespoke menu design", "Table styling"] },
    ],
    portfolio: Array.from({ length: 6 }, (_, k) => foodImage(i + k)),
  };
});

export const REVIEWS: Review[] = CHEFS.flatMap((chef, ci) =>
  Array.from({ length: 4 }, (_, ri) => {
    const authors = ["Emma Thompson", "David Park", "Olivia Nguyen", "Michael Brown", "Sarah Kim", "Daniel Lee"];
    const comments = [
      "Absolutely phenomenal! Every course was a work of art. Our guests are still talking about it.",
      "Professional, punctual, and incredibly talented. The kitchen was spotless afterward.",
      "Best dining experience we've had at home. Worth every penny.",
      "Accommodated all our dietary needs beautifully. Highly recommend!",
    ];
    return {
      id: `rev-${ci}-${ri}`,
      chefId: chef.id,
      author: authors[(ci + ri) % authors.length],
      avatar: avatarImage(ci + ri + 20, initials(authors[(ci + ri) % authors.length])),
      rating: 5 - (ri % 2),
      date: new Date(2025, 11 - ri, 12 - ri).toISOString(),
      eventType: EVENT_TYPES[(ci + ri) % EVENT_TYPES.length].name,
      comment: comments[ri % comments.length],
      reply: ri === 0 ? "Thank you so much! It was a joy cooking for you." : undefined,
    };
  })
);

export const TESTIMONIALS: Testimonial[] = [
  { id: "t1", name: "Jennifer Wallace", role: "Event Host", avatar: avatarImage(30, "JW"), rating: 5, quote: "ChefConnect made our anniversary dinner unforgettable. Booking was effortless and the chef exceeded every expectation." },
  { id: "t2", name: "Robert Chen", role: "Corporate Manager", avatar: avatarImage(31, "RC"), rating: 5, quote: "We use ChefConnect for all our executive events now. Consistent, professional, and impressive every single time." },
  { id: "t3", name: "Maria Gonzalez", role: "Bride", avatar: avatarImage(32, "MG"), rating: 5, quote: "Our wedding catering was flawless. The team handled everything and the food was pure magic." },
  { id: "t4", name: "Thomas Wright", role: "Food Enthusiast", avatar: avatarImage(33, "TW"), rating: 4, quote: "Discovering hidden culinary talent has never been easier. The chef profiles and reviews are super helpful." },
];

export const CURRENT_USER: User = {
  id: "user-1",
  name: "Alex Johnson",
  email: "alex@example.com",
  role: "customer",
  avatar: avatarImage(40, "AJ"),
  phone: "+1 (555) 123-4567",
  location: "New York, NY",
  createdAt: "2024-06-15T00:00:00.000Z",
};

export const BOOKINGS: Booking[] = [
  { id: "bk-1", chefId: "chef-1", chefName: "Marco Bellucci", chefAvatar: CHEFS[0].avatar, customerName: "Alex Johnson", customerAvatar: CURRENT_USER.avatar, eventType: "Private Dinner", date: "2026-08-14", time: "7:00 PM", guests: 6, address: "221B Baker St, New York, NY", packageName: "Signature", total: 690, status: "confirmed", createdAt: "2026-07-01T10:00:00.000Z", specialRequirements: "One guest is vegetarian." },
  { id: "bk-2", chefId: "chef-3", chefName: "Kenji Tanaka", chefAvatar: CHEFS[2].avatar, customerName: "Alex Johnson", customerAvatar: CURRENT_USER.avatar, eventType: "Birthday Party", date: "2026-09-02", time: "6:30 PM", guests: 10, address: "12 Park Ave, New York, NY", packageName: "Luxe", total: 1750, status: "pending", createdAt: "2026-07-10T14:00:00.000Z" },
  { id: "bk-3", chefId: "chef-2", chefName: "Amélie Laurent", chefAvatar: CHEFS[1].avatar, customerName: "Alex Johnson", customerAvatar: CURRENT_USER.avatar, eventType: "Family Gathering", date: "2026-05-20", time: "1:00 PM", guests: 8, address: "88 Sunset Blvd, New York, NY", packageName: "Essentials", total: 520, status: "completed", createdAt: "2026-05-01T09:00:00.000Z" },
  { id: "bk-4", chefId: "chef-5", chefName: "Carlos Mendez", chefAvatar: CHEFS[4].avatar, customerName: "Alex Johnson", customerAvatar: CURRENT_USER.avatar, eventType: "Corporate Event", date: "2026-04-11", time: "12:00 PM", guests: 25, address: "500 5th Ave, New York, NY", packageName: "Signature", total: 3250, status: "completed", createdAt: "2026-03-20T09:00:00.000Z" },
  { id: "bk-5", chefId: "chef-7", chefName: "Isabella Rossi", chefAvatar: CHEFS[6].avatar, customerName: "Alex Johnson", customerAvatar: CURRENT_USER.avatar, eventType: "Wedding", date: "2026-03-01", time: "5:00 PM", guests: 40, address: "1 Grand Plaza, New York, NY", packageName: "Luxe", total: 7000, status: "cancelled", createdAt: "2026-02-01T09:00:00.000Z" },
];

export const CHEF_BOOKINGS: Booking[] = [
  { id: "cbk-1", chefId: "chef-1", chefName: "Marco Bellucci", chefAvatar: CHEFS[0].avatar, customerName: "Emma Thompson", customerAvatar: avatarImage(21, "ET"), eventType: "Wedding", date: "2026-08-22", time: "5:00 PM", guests: 30, address: "45 Rose Garden, New York, NY", packageName: "Luxe", total: 5250, status: "pending", createdAt: "2026-07-11T09:00:00.000Z" },
  { id: "cbk-2", chefId: "chef-1", chefName: "Marco Bellucci", chefAvatar: CHEFS[0].avatar, customerName: "David Park", customerAvatar: avatarImage(22, "DP"), eventType: "Private Dinner", date: "2026-08-14", time: "7:00 PM", guests: 6, address: "221B Baker St, New York, NY", packageName: "Signature", total: 690, status: "confirmed", createdAt: "2026-07-01T10:00:00.000Z" },
  { id: "cbk-3", chefId: "chef-1", chefName: "Marco Bellucci", chefAvatar: CHEFS[0].avatar, customerName: "Olivia Nguyen", customerAvatar: avatarImage(23, "ON"), eventType: "Corporate Event", date: "2026-07-30", time: "12:00 PM", guests: 20, address: "500 5th Ave, New York, NY", packageName: "Signature", total: 2200, status: "confirmed", createdAt: "2026-07-05T10:00:00.000Z" },
  { id: "cbk-4", chefId: "chef-1", chefName: "Marco Bellucci", chefAvatar: CHEFS[0].avatar, customerName: "Michael Brown", customerAvatar: avatarImage(24, "MB"), eventType: "Birthday Party", date: "2026-06-18", time: "6:30 PM", guests: 12, address: "77 Hill Rd, New York, NY", packageName: "Essentials", total: 780, status: "completed", createdAt: "2026-06-01T10:00:00.000Z" },
];

export const NOTIFICATIONS: Notification[] = [
  { id: "n1", title: "Booking Confirmed", message: "Marco Bellucci confirmed your Private Dinner on Aug 14.", type: "booking", read: false, createdAt: "2026-07-12T08:30:00.000Z" },
  { id: "n2", title: "Payment Received", message: "Your payment of $690 was processed successfully.", type: "payment", read: false, createdAt: "2026-07-12T08:31:00.000Z" },
  { id: "n3", title: "New Message", message: "Kenji Tanaka sent you a message about your booking.", type: "message", read: true, createdAt: "2026-07-11T17:12:00.000Z" },
  { id: "n4", title: "Welcome to ChefConnect", message: "Explore top chefs near you and book your first experience.", type: "system", read: true, createdAt: "2026-07-01T10:00:00.000Z" },
];

export const PAYMENTS: Payment[] = [
  { id: "pay-1", bookingId: "bk-1", description: "Private Dinner — Marco Bellucci", amount: 690, status: "paid", date: "2026-07-01", method: "Visa •••• 4242" },
  { id: "pay-2", bookingId: "bk-3", description: "Family Gathering — Amélie Laurent", amount: 520, status: "paid", date: "2026-05-01", method: "Mastercard •••• 8210" },
  { id: "pay-3", bookingId: "bk-4", description: "Corporate Event — Carlos Mendez", amount: 3250, status: "paid", date: "2026-03-20", method: "Visa •••• 4242" },
  { id: "pay-4", bookingId: "bk-2", description: "Birthday Party — Kenji Tanaka", amount: 1750, status: "pending", date: "2026-07-10", method: "Visa •••• 4242" },
  { id: "pay-5", bookingId: "bk-5", description: "Wedding — Isabella Rossi", amount: 7000, status: "refunded", date: "2026-02-01", method: "Amex •••• 1005" },
];

export const CONVERSATIONS: Conversation[] = [
  {
    id: "conv-1", name: "Marco Bellucci", avatar: CHEFS[0].avatar, online: true,
    lastMessage: "Perfect, I'll bring the truffle oil!", lastTime: "2026-07-12T09:15:00.000Z", unread: 2,
    messages: [
      { id: "m1", conversationId: "conv-1", senderId: "chef-1", text: "Hi Alex! Excited to cook for your dinner on the 14th.", createdAt: "2026-07-12T09:00:00.000Z" },
      { id: "m2", conversationId: "conv-1", senderId: "user-1", text: "Hi Marco! One of my guests is vegetarian, is that okay?", createdAt: "2026-07-12T09:05:00.000Z" },
      { id: "m3", conversationId: "conv-1", senderId: "chef-1", text: "Absolutely, I'll prepare a special course for them.", createdAt: "2026-07-12T09:10:00.000Z" },
      { id: "m4", conversationId: "conv-1", senderId: "chef-1", text: "Perfect, I'll bring the truffle oil!", createdAt: "2026-07-12T09:15:00.000Z" },
    ],
  },
  {
    id: "conv-2", name: "Kenji Tanaka", avatar: CHEFS[2].avatar, online: false,
    lastMessage: "Let me know the guest count by Friday.", lastTime: "2026-07-11T16:40:00.000Z", unread: 0,
    messages: [
      { id: "m5", conversationId: "conv-2", senderId: "chef-3", text: "Thanks for booking! Looking forward to the omakase night.", createdAt: "2026-07-11T16:30:00.000Z" },
      { id: "m6", conversationId: "conv-2", senderId: "chef-3", text: "Let me know the guest count by Friday.", createdAt: "2026-07-11T16:40:00.000Z" },
    ],
  },
  {
    id: "conv-3", name: "Amélie Laurent", avatar: CHEFS[1].avatar, online: true,
    lastMessage: "Thank you for the wonderful review!", lastTime: "2026-05-21T11:00:00.000Z", unread: 0,
    messages: [
      { id: "m7", conversationId: "conv-3", senderId: "chef-2", text: "Thank you for the wonderful review!", createdAt: "2026-05-21T11:00:00.000Z" },
    ],
  },
];

export const PLATFORM_USERS: User[] = [
  { id: "u-101", name: "Emma Thompson", email: "emma@example.com", role: "customer", avatar: avatarImage(21, "ET"), location: "New York, NY", createdAt: "2025-01-12", status: "active" },
  { id: "u-102", name: "David Park", email: "david@example.com", role: "customer", avatar: avatarImage(22, "DP"), location: "Boston, MA", createdAt: "2025-02-03", status: "active" },
  { id: "u-103", name: "Olivia Nguyen", email: "olivia@example.com", role: "customer", avatar: avatarImage(23, "ON"), location: "Austin, TX", createdAt: "2025-03-18", status: "blocked" },
  { id: "u-104", name: "Michael Brown", email: "michael@example.com", role: "customer", avatar: avatarImage(24, "MB"), location: "Seattle, WA", createdAt: "2025-04-22", status: "active" },
  { id: "u-105", name: "Sarah Kim", email: "sarah@example.com", role: "customer", avatar: avatarImage(25, "SK"), location: "Chicago, IL", createdAt: "2025-05-30", status: "active" },
];

export const PENDING_CHEFS = CHEFS.filter((c) => !c.verified).map((c) => ({
  ...c,
  documents: ["Government ID", "Culinary Certificate", "Food Handler License"],
  submittedAt: "2026-07-08",
}));

export const COMPLAINTS: Complaint[] = [
  { id: "c-1", from: "Emma Thompson", against: "Carlos Mendez", subject: "Late arrival for event", category: "customer", status: "open", date: "2026-07-09", description: "Chef arrived 45 minutes late which delayed the corporate lunch." },
  { id: "c-2", from: "Kenji Tanaka", against: "David Park", subject: "Payment dispute", category: "chef", status: "in-progress", date: "2026-07-05", description: "Customer requested a refund after the event was completed successfully." },
  { id: "c-3", from: "Sarah Kim", against: "Priya Sharma", subject: "Menu mismatch", category: "customer", status: "resolved", date: "2026-06-28", description: "The served menu differed from the agreed package." },
];

export function getChefById(id: string) {
  return CHEFS.find((c) => c.id === id);
}
export function getReviewsByChef(id: string) {
  return REVIEWS.filter((r) => r.chefId === id);
}
