export type UserRole = "customer" | "chef" | "admin";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar: string;
  phone?: string;
  location?: string;
  createdAt: string;
  verified?: boolean;
  status?: "active" | "blocked";
}

export type CuisineType =
  | "Italian"
  | "French"
  | "Japanese"
  | "Indian"
  | "Mexican"
  | "Thai"
  | "Mediterranean"
  | "American"
  | "Chinese"
  | "Spanish";

export type EventType =
  | "Birthday Party"
  | "Wedding"
  | "Corporate Event"
  | "Family Gathering"
  | "Private Dinner";

export interface PricingPackage {
  id: string;
  name: string;
  description: string;
  pricePerPerson: number;
  minGuests: number;
  courses: number;
  features: string[];
  popular?: boolean;
}

export interface Certification {
  id: string;
  name: string;
  issuer: string;
  year: number;
}

export interface ExperienceItem {
  id: string;
  role: string;
  place: string;
  startYear: number;
  endYear?: number;
  description: string;
}

export interface Review {
  id: string;
  chefId: string;
  author: string;
  avatar: string;
  rating: number;
  date: string;
  eventType: EventType;
  comment: string;
  reply?: string;
}

export interface Chef {
  id: string;
  name: string;
  avatar: string;
  coverImage: string;
  specialization: string;
  bio: string;
  cuisines: CuisineType[];
  specialties: string[];
  rating: number;
  reviewCount: number;
  experienceYears: number;
  startingPrice: number;
  location: string;
  available: boolean;
  featured?: boolean;
  verified: boolean;
  eventTypes: EventType[];
  certifications: Certification[];
  experience: ExperienceItem[];
  packages: PricingPackage[];
  portfolio: string[];
  responseTime: string;
  completedEvents: number;
}

export type BookingStatus =
  | "pending"
  | "confirmed"
  | "completed"
  | "cancelled"
  | "rejected";

export interface Booking {
  id: string;
  chefId: string;
  chefName: string;
  chefAvatar: string;
  customerName: string;
  customerAvatar: string;
  eventType: EventType;
  date: string;
  time: string;
  guests: number;
  address: string;
  packageName: string;
  specialRequirements?: string;
  total: number;
  status: BookingStatus;
  createdAt: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: "booking" | "payment" | "system" | "message";
  read: boolean;
  createdAt: string;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  text: string;
  createdAt: string;
  attachment?: { name: string; type: string };
}

export interface Conversation {
  id: string;
  name: string;
  avatar: string;
  online: boolean;
  lastMessage: string;
  lastTime: string;
  unread: number;
  messages: Message[];
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  avatar: string;
  rating: number;
  quote: string;
}

export interface Payment {
  id: string;
  bookingId: string;
  description: string;
  amount: number;
  status: "paid" | "pending" | "refunded";
  date: string;
  method: string;
}

export interface Complaint {
  id: string;
  from: string;
  against: string;
  subject: string;
  category: "customer" | "chef";
  status: "open" | "in-progress" | "resolved";
  date: string;
  description: string;
}
