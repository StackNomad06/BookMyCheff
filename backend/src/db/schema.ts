import { pgTable, text, integer, real, boolean, pgEnum } from "drizzle-orm/pg-core";

export const roleEnum = pgEnum("role", ["customer", "chef", "admin"]);
export const userStatusEnum = pgEnum("user_status", ["active", "blocked"]);
export const bookingStatusEnum = pgEnum("booking_status", ["pending", "confirmed", "completed", "cancelled", "rejected"]);
export const paymentStatusEnum = pgEnum("payment_status", ["pending", "paid", "refunded", "failed"]);
export const notificationTypeEnum = pgEnum("notification_type", ["booking", "payment", "message", "system"]);
export const complaintCategoryEnum = pgEnum("complaint_category", ["customer", "chef"]);
export const complaintStatusEnum = pgEnum("complaint_status", ["open", "in_progress", "resolved"]);
export const bannerPlacementEnum = pgEnum("banner_placement", ["homepage_top", "homepage_middle", "homepage_bottom"]);
export const bannerStatusEnum = pgEnum("banner_status", ["active", "draft"]);
export const otpTypeEnum = pgEnum("otp_type", ["email_verification", "password_reset"]);

export const users = pgTable("users", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: roleEnum().notNull().default("customer"),
  avatar: text("avatar"),
  phone: text("phone"),
  location: text("location"),
  bio: text("bio"),
  status: userStatusEnum().notNull().default("active"),
  verified: boolean("verified").notNull().default(false),
  emailVerifiedAt: text("email_verified_at"),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export const chefs = pgTable("chefs", {
  id: text("id").primaryKey(),
  specialization: text("specialization").notNull(),
  coverImage: text("cover_image"),
  bio: text("bio"),
  rating: real("rating").notNull().default(0),
  reviewCount: integer("review_count").notNull().default(0),
  experienceYears: integer("experience_years").notNull(),
  startingPrice: real("starting_price").notNull(),
  location: text("location").notNull(),
  available: boolean("available").notNull().default(true),
  featured: boolean("featured").notNull().default(false),
  verified: boolean("verified").notNull().default(false),
  responseTime: text("response_time"),
  completedEvents: integer("completed_events").notNull().default(0),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export const chefCuisines = pgTable("chef_cuisines", {
  id: text("id").primaryKey(),
  chefId: text("chef_id").notNull(),
  cuisine: text("cuisine").notNull(),
});

export const chefSpecialties = pgTable("chef_specialties", {
  id: text("id").primaryKey(),
  chefId: text("chef_id").notNull(),
  name: text("name").notNull(),
});

export const chefEventTypes = pgTable("chef_event_types", {
  id: text("id").primaryKey(),
  chefId: text("chef_id").notNull(),
  eventType: text("event_type").notNull(),
});

export const pricingPackages = pgTable("pricing_packages", {
  id: text("id").primaryKey(),
  chefId: text("chef_id").notNull(),
  name: text("name").notNull(),
  description: text("description"),
  pricePerPerson: real("price_per_person").notNull(),
  minGuests: integer("min_guests").notNull(),
  courses: integer("courses").notNull(),
  features: text("features"),
  popular: boolean("popular").notNull().default(false),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export const certifications = pgTable("certifications", {
  id: text("id").primaryKey(),
  chefId: text("chef_id").notNull(),
  name: text("name").notNull(),
  issuer: text("issuer").notNull(),
  year: integer("year").notNull(),
  fileUrl: text("file_url"),
  createdAt: text("created_at").notNull(),
});

export const experience = pgTable("experience", {
  id: text("id").primaryKey(),
  chefId: text("chef_id").notNull(),
  role: text("role").notNull(),
  place: text("place").notNull(),
  startYear: integer("start_year").notNull(),
  endYear: integer("end_year"),
  description: text("description"),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const portfolioImages = pgTable("portfolio_images", {
  id: text("id").primaryKey(),
  chefId: text("chef_id").notNull(),
  imageUrl: text("image_url").notNull(),
  caption: text("caption"),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: text("created_at").notNull(),
});

export const bookings = pgTable("bookings", {
  id: text("id").primaryKey(),
  chefId: text("chef_id").notNull(),
  customerId: text("customer_id").notNull(),
  packageId: text("package_id").notNull(),
  eventType: text("event_type").notNull(),
  date: text("date").notNull(),
  time: text("time").notNull(),
  guests: integer("guests").notNull(),
  address: text("address"),
  specialRequirements: text("special_requirements"),
  packageName: text("package_name"),
  subtotal: real("subtotal").notNull(),
  serviceFee: real("service_fee").notNull(),
  tax: real("tax").notNull(),
  total: real("total").notNull(),
  status: bookingStatusEnum().notNull().default("pending"),
  cancelledAt: text("cancelled_at"),
  cancelReason: text("cancel_reason"),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export const payments = pgTable("payments", {
  id: text("id").primaryKey(),
  bookingId: text("booking_id").notNull().unique(),
  customerId: text("customer_id").notNull(),
  chefId: text("chef_id").notNull(),
  amount: real("amount").notNull(),
  platformFee: real("platform_fee").notNull(),
  chefPayout: real("chef_payout").notNull(),
  status: paymentStatusEnum().notNull().default("pending"),
  method: text("method"),
  paidAt: text("paid_at"),
  refundedAt: text("refunded_at"),
  createdAt: text("created_at").notNull(),
});

export const reviews = pgTable("reviews", {
  id: text("id").primaryKey(),
  bookingId: text("booking_id").notNull().unique(),
  chefId: text("chef_id").notNull(),
  customerId: text("customer_id").notNull(),
  authorName: text("author_name").notNull(),
  authorAvatar: text("author_avatar"),
  rating: integer("rating").notNull(),
  eventType: text("event_type"),
  comment: text("comment").notNull(),
  createdAt: text("created_at").notNull(),
});

export const reviewReplies = pgTable("review_replies", {
  id: text("id").primaryKey(),
  reviewId: text("review_id").notNull().unique(),
  chefId: text("chef_id").notNull(),
  text: text("text").notNull(),
  createdAt: text("created_at").notNull(),
});

export const favorites = pgTable("favorites", {
  id: text("id").primaryKey(),
  customerId: text("customer_id").notNull(),
  chefId: text("chef_id").notNull(),
  createdAt: text("created_at").notNull(),
});

export const conversations = pgTable("conversations", {
  id: text("id").primaryKey(),
  chefId: text("chef_id").notNull(),
  customerId: text("customer_id").notNull(),
  bookingId: text("booking_id"),
  lastMessage: text("last_message"),
  lastTime: text("last_time"),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export const messages = pgTable("messages", {
  id: text("id").primaryKey(),
  conversationId: text("conversation_id").notNull(),
  senderId: text("sender_id").notNull(),
  text: text("text").notNull(),
  attachmentUrl: text("attachment_url"),
  attachmentName: text("attachment_name"),
  attachmentType: text("attachment_type"),
  readAt: text("read_at"),
  createdAt: text("created_at").notNull(),
});

export const notifications = pgTable("notifications", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull(),
  title: text("title").notNull(),
  message: text("message").notNull(),
  type: notificationTypeEnum().notNull(),
  read: boolean("read").notNull().default(false),
  link: text("link"),
  createdAt: text("created_at").notNull(),
});

export const complaints = pgTable("complaints", {
  id: text("id").primaryKey(),
  fromUserId: text("from_user_id").notNull(),
  againstUserId: text("against_user_id").notNull(),
  bookingId: text("booking_id"),
  subject: text("subject").notNull(),
  description: text("description").notNull(),
  category: complaintCategoryEnum().notNull(),
  status: complaintStatusEnum().notNull().default("open"),
  resolvedAt: text("resolved_at"),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export const cuisines = pgTable("cuisines", {
  id: text("id").primaryKey(),
  name: text("name").notNull().unique(),
  displayOrder: integer("display_order").notNull().default(0),
});

export const eventTypes = pgTable("event_types", {
  id: text("id").primaryKey(),
  name: text("name").notNull().unique(),
  description: text("description"),
  displayOrder: integer("display_order").notNull().default(0),
});

export const testimonials = pgTable("testimonials", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  role: text("role"),
  avatar: text("avatar"),
  rating: integer("rating").notNull().default(5),
  quote: text("quote").notNull(),
  displayOrder: integer("display_order").notNull().default(0),
  active: boolean("active").notNull().default(true),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export const faqs = pgTable("faqs", {
  id: text("id").primaryKey(),
  question: text("question").notNull(),
  answer: text("answer").notNull(),
  displayOrder: integer("display_order").notNull().default(0),
  active: boolean("active").notNull().default(true),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export const banners = pgTable("banners", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  subtitle: text("subtitle"),
  imageUrl: text("image_url"),
  linkUrl: text("link_url"),
  placement: bannerPlacementEnum().notNull(),
  status: bannerStatusEnum().notNull().default("draft"),
  displayOrder: integer("display_order").notNull().default(0),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export const contentSettings = pgTable("content_settings", {
  id: text("id").primaryKey(),
  key: text("key").notNull().unique(),
  value: text("value").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export const chefAvailability = pgTable("chef_availability", {
  id: text("id").primaryKey(),
  chefId: text("chef_id").notNull(),
  date: text("date").notNull(),
  blocked: boolean("blocked").notNull().default(false),
  timeSlots: text("time_slots"),
});

export const otpCodes = pgTable("otp_codes", {
  id: text("id").primaryKey(),
  email: text("email").notNull(),
  code: text("code").notNull(),
  type: otpTypeEnum().notNull(),
  expiresAt: text("expires_at").notNull(),
  usedAt: text("used_at"),
  createdAt: text("created_at").notNull(),
});

export const passwordResets = pgTable("password_resets", {
  id: text("id").primaryKey(),
  email: text("email").notNull(),
  token: text("token").notNull().unique(),
  expiresAt: text("expires_at").notNull(),
  usedAt: text("used_at"),
  createdAt: text("created_at").notNull(),
});
