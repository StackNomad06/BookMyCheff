import { db, schema } from "./index.js";
import { sql, eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { v4 as uuid } from "uuid";

const now = new Date().toISOString();

function hash(plain: string) {
  return bcrypt.hashSync(plain, 10);
}

async function clearAll() {
  const tables = [
    "password_resets", "otp_codes", "chef_availability", "content_settings",
    "banners", "faqs", "testimonials", "event_types", "cuisines",
    "complaints", "notifications", "messages", "conversations", "favorites",
    "review_replies", "reviews", "payments", "bookings", "portfolio_images",
    "experience", "certifications", "pricing_packages", "chef_event_types",
    "chef_specialties", "chef_cuisines", "chefs", "users",
  ];
  for (const t of tables) {
    await db.execute(sql`delete from ${sql.identifier(t)}`);
  }
}

async function main() {
  console.log("Seeding database...");
  await clearAll();

  // Admin
  await db.insert(schema.users).values({
    id: uuid(), name: "Admin User", email: "admin@chefconnect.com",
    passwordHash: hash("admin123"), role: "admin", status: "active",
    verified: true, emailVerifiedAt: now, createdAt: now, updatedAt: now,
    avatar: "https://ui-avatars.com/api/?name=Admin+User&size=256&background=6B7280&color=fff&rounded=true&bold=true",
  });

  // Customers
  const customers = [
    { id: uuid(), name: "Emma Thompson", email: "emma@example.com", location: "New York, NY" },
    { id: uuid(), name: "James Wilson", email: "james@example.com", location: "Los Angeles, CA" },
    { id: uuid(), name: "Sophia Chen", email: "sophia@example.com", location: "Chicago, IL" },
  ];
  for (const c of customers) {
    await db.insert(schema.users).values({
      id: c.id, name: c.name, email: c.email, passwordHash: hash("password123"),
      role: "customer", status: "active", verified: true, emailVerifiedAt: now,
      location: c.location, bio: "Food enthusiast who loves trying new cuisines.",
      createdAt: now, updatedAt: now,
      avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(c.name)}&size=256&background=6366F1&color=fff&rounded=true&bold=true`,
    });
  }

  // Chefs
  const chefs = [
    { id: uuid(), name: "Marco Bellucci", email: "marco@chefconnect.com", specialization: "Italian Fine Dining", location: "New York, NY", years: 12, price: 85, rating: 4.8, reviews: 86, events: 320, verified: true, featured: true, responseTime: "1h", bio: "Award-winning chef with Michelin-star experience specializing in authentic Italian cuisine with a modern twist." },
    { id: uuid(), name: "Sophie Laurent", email: "sophie@chefconnect.com", specialization: "French Patisserie & Cuisine", location: "New York, NY", years: 8, price: 95, rating: 4.9, reviews: 64, events: 210, verified: true, featured: true, responseTime: "2h", bio: "Classically trained French chef from Le Cordon Bleu Paris, bringing elegance to every plate." },
    { id: uuid(), name: "Raj Patel", email: "raj@chefconnect.com", specialization: "Indian & Fusion", location: "San Francisco, CA", years: 10, price: 70, rating: 4.7, reviews: 52, events: 180, verified: true, featured: false, responseTime: "2h", bio: "Bringing the rich flavors of India with a contemporary fusion twist." },
    { id: uuid(), name: "Maria Gonzalez", email: "maria@chefconnect.com", specialization: "Mexican & Latin American", location: "Austin, TX", years: 15, price: 75, rating: 4.6, reviews: 93, events: 410, verified: true, featured: true, responseTime: "1h", bio: "Authentic Mexican flavors passed down through three generations." },
    { id: uuid(), name: "Kenji Tanaka", email: "kenji@chefconnect.com", specialization: "Japanese & Sushi", location: "Los Angeles, CA", years: 18, price: 120, rating: 4.9, reviews: 120, events: 500, verified: true, featured: true, responseTime: "30min", bio: "Master sushi chef with traditional training in Tokyo's Tsukiji market." },
    { id: uuid(), name: "Olivia Hart", email: "olivia@chefconnect.com", specialization: "Farm-to-Table Modern American", location: "Portland, OR", years: 7, price: 65, rating: 4.5, reviews: 38, events: 95, verified: false, featured: false, responseTime: "3h", bio: "Sustainable, seasonal cooking that celebrates local ingredients." },
    { id: uuid(), name: "Antonio Rossi", email: "antonio@chefconnect.com", specialization: "Mediterranean & Italian", location: "Miami, FL", years: 14, price: 90, rating: 4.7, reviews: 78, events: 290, verified: true, featured: false, responseTime: "2h", bio: "Coastal Mediterranean flavors from Sicily to the Amalfi Coast." },
    { id: uuid(), name: "Priya Sharma", email: "priya@chefconnect.com", specialization: "Vegan & Plant-Based", location: "Los Angeles, CA", years: 6, price: 60, rating: 4.4, reviews: 41, events: 130, verified: false, featured: false, responseTime: "4h", bio: "Plant-based cuisine that surprises and delights even the most devoted carnivores." },
  ];

  const chefColors = ["D97706", "7C3AED", "059669", "DC2626", "1D4ED8", "0F766E", "BE123C", "4F46E5"];

  for (let ci = 0; ci < chefs.length; ci++) {
    const c = chefs[ci]!;
    await db.insert(schema.users).values({
      id: c.id, name: c.name, email: c.email, passwordHash: hash("password123"),
      role: "chef", status: "active", verified: true, emailVerifiedAt: now,
      bio: c.bio, location: c.location, createdAt: now, updatedAt: now,
      avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(c.name)}&size=256&background=${chefColors[ci]}&color=fff&rounded=true&bold=true`,
    });
    await db.insert(schema.chefs).values({
      id: c.id, specialization: c.specialization, bio: c.bio,
      rating: c.rating, reviewCount: c.reviews, experienceYears: c.years,
      startingPrice: c.price, location: c.location, available: true,
      featured: c.featured, verified: c.verified, responseTime: c.responseTime,
      completedEvents: c.events, createdAt: now, updatedAt: now,
      coverImage: `https://picsum.photos/seed/chefcover${ci}/1200/500.jpg`,
    });
  }

  // Chef cuisines
  const cuisineData: { chefId: string; cuisines: string[] }[] = [
    { chefId: chefs[0]!.id, cuisines: ["Italian", "Mediterranean"] },
    { chefId: chefs[1]!.id, cuisines: ["French", "Italian"] },
    { chefId: chefs[2]!.id, cuisines: ["Indian", "Fusion", "Thai"] },
    { chefId: chefs[3]!.id, cuisines: ["Mexican", "Latin American", "Spanish"] },
    { chefId: chefs[4]!.id, cuisines: ["Japanese", "Sushi", "Seafood"] },
    { chefId: chefs[5]!.id, cuisines: ["American", "Farm-to-Table"] },
    { chefId: chefs[6]!.id, cuisines: ["Italian", "Mediterranean", "Greek"] },
    { chefId: chefs[7]!.id, cuisines: ["Vegan", "Indian", "Fusion"] },
  ];
  for (const c of cuisineData) {
    for (const cuisine of c.cuisines) {
      await db.insert(schema.chefCuisines).values({ id: uuid(), chefId: c.chefId, cuisine });
    }
  }

  // Chef specialties
  const specialtyData: { chefId: string; specialties: string[] }[] = [
    { chefId: chefs[0]!.id, specialties: ["Handmade Pasta", "Truffle Dishes", "Wine Pairing", "Vegan Options"] },
    { chefId: chefs[1]!.id, specialties: ["French Pastry", "Soufflé", "Chocolate Work", "Molecular Gastronomy"] },
    { chefId: chefs[2]!.id, specialties: ["Tandoori", "Curries", "Biryani", "Street Food"] },
    { chefId: chefs[3]!.id, specialties: ["Tacos", "Tamales", "Mole", "Ceviche"] },
    { chefId: chefs[4]!.id, specialties: ["Nigiri", "Sashimi", "Tempura", "Kaiseki"] },
    { chefId: chefs[5]!.id, specialties: ["Seasonal Menu", "Preservation", "Foraging", "Artisan Bread"] },
    { chefId: chefs[6]!.id, specialties: ["Seafood", "Pasta", "Grilled Meats", "Antipasti"] },
    { chefId: chefs[7]!.id, specialties: ["Plant-Based Proteins", "Raw Food", "Fermentation", "Baking"] },
  ];
  for (const c of specialtyData) {
    for (const name of c.specialties) {
      await db.insert(schema.chefSpecialties).values({ id: uuid(), chefId: c.chefId, name });
    }
  }

  // Chef event types
  const chefEventTypeData: { chefId: string; types: string[] }[] = [
    { chefId: chefs[0]!.id, types: ["Private Dinner", "Wedding", "Corporate Event", "Birthday Party"] },
    { chefId: chefs[1]!.id, types: ["Private Dinner", "Wedding", "Holiday Party"] },
    { chefId: chefs[2]!.id, types: ["Private Dinner", "Birthday Party", "Cooking Class"] },
    { chefId: chefs[3]!.id, types: ["Private Dinner", "Corporate Event", "Holiday Party"] },
    { chefId: chefs[4]!.id, types: ["Private Dinner", "Wedding", "Birthday Party", "Corporate Event"] },
    { chefId: chefs[5]!.id, types: ["Private Dinner", "Cooking Class"] },
    { chefId: chefs[6]!.id, types: ["Private Dinner", "Wedding", "Corporate Event"] },
    { chefId: chefs[7]!.id, types: ["Private Dinner", "Cooking Class", "Birthday Party"] },
  ];
  for (const c of chefEventTypeData) {
    for (const eventType of c.types) {
      await db.insert(schema.chefEventTypes).values({ id: uuid(), chefId: c.chefId, eventType });
    }
  }

  // Pricing packages
  const packageConfigs: { chefId: string; packages: any[] }[] = [
    { chefId: chefs[0]!.id, packages: [
      { name: "Essentials", desc: "A refined 3-course dinner", price: 85, min: 2, courses: 3, features: ["Menu consultation", "Grocery shopping", "Cooking & serving", "Kitchen cleanup"], popular: false, order: 1 },
      { name: "Signature", desc: "An exquisite 4-course culinary journey", price: 120, min: 4, courses: 4, features: ["Menu consultation", "Grocery shopping", "Cooking & serving", "Kitchen cleanup", "Wine pairing", "Custom menu"], popular: true, order: 2 },
      { name: "Luxe", desc: "5-course premium dining with amuse-bouche", price: 180, min: 6, courses: 5, features: ["Menu consultation", "Premium ingredients", "Cooking & serving", "Kitchen cleanup", "Sommeliér service", "Custom menu", "Tablescaping"], popular: false, order: 3 },
    ]},
    { chefId: chefs[1]!.id, packages: [
      { name: "Essentials", desc: "3-course French classic", price: 95, min: 2, courses: 3, features: ["Menu consultation", "Grocery shopping", "Cooking & serving", "Kitchen cleanup"], popular: false, order: 1 },
      { name: "Signature", desc: "4-course Parisian experience", price: 150, min: 4, courses: 4, features: ["Menu consultation", "Premium ingredients", "Cooking & serving", "Kitchen cleanup", "Wine pairing"], popular: true, order: 2 },
      { name: "Luxe", desc: "5-course gastronomic journey", price: 220, min: 6, courses: 5, features: ["Menu consultation", "Premium ingredients", "Cooking & serving", "Kitchen cleanup", "Champagne toast", "Custom menu", "Pastry cart"], popular: false, order: 3 },
    ]},
    { chefId: chefs[2]!.id, packages: [
      { name: "Essentials", desc: "3-course Indian feast", price: 70, min: 2, courses: 3, features: ["Menu consultation", "Grocery shopping", "Cooking & serving", "Kitchen cleanup"], popular: false, order: 1 },
      { name: "Signature", desc: "4-course fusion experience", price: 100, min: 4, courses: 4, features: ["Menu consultation", "Grocery shopping", "Cooking & serving", "Kitchen cleanup", "Chutney bar"], popular: true, order: 2 },
    ]},
    { chefId: chefs[3]!.id, packages: [
      { name: "Essentials", desc: "3-course Mexican traditional", price: 75, min: 2, courses: 3, features: ["Menu consultation", "Grocery shopping", "Cooking & serving", "Kitchen cleanup"], popular: false, order: 1 },
      { name: "Signature", desc: "4-course Fiesta", price: 110, min: 4, courses: 4, features: ["Menu consultation", "Premium ingredients", "Cooking & serving", "Kitchen cleanup", "Margarita pairing"], popular: true, order: 2 },
      { name: "Luxe", desc: "5-course Grand Fiesta", price: 160, min: 6, courses: 5, features: ["Menu consultation", "Premium ingredients", "Cooking & serving", "Kitchen cleanup", "Tequila tasting", "Live guacamole"], popular: false, order: 3 },
    ]},
    { chefId: chefs[4]!.id, packages: [
      { name: "Essentials", desc: "Omakase 8 pieces", price: 120, min: 2, courses: 1, features: ["Menu consultation", "Premium fish sourcing", "Sushi preparation", "Kitchen cleanup"], popular: false, order: 1 },
      { name: "Signature", desc: "Omakase 12 pieces + appetizer", price: 180, min: 4, courses: 2, features: ["Menu consultation", "Premium fish sourcing", "Sushi preparation", "Kitchen cleanup", "Sake pairing"], popular: true, order: 2 },
      { name: "Luxe", desc: "Full Kaiseki experience", price: 280, min: 6, courses: 7, features: ["Menu consultation", "Premium fish sourcing", "Kaiseki preparation", "Kitchen cleanup", "Sake tasting", "Japanese tea ceremony"], popular: false, order: 3 },
    ]},
    { chefId: chefs[5]!.id, packages: [
      { name: "Essentials", desc: "3-course seasonal dinner", price: 65, min: 2, courses: 3, features: ["Menu consultation", "Farmers market shopping", "Cooking & serving", "Kitchen cleanup"], popular: true, order: 1 },
      { name: "Signature", desc: "4-course farm feast", price: 95, min: 4, courses: 4, features: ["Menu consultation", "Farmers market shopping", "Cooking & serving", "Kitchen cleanup", "Herb garden tour"], popular: false, order: 2 },
    ]},
    { chefId: chefs[6]!.id, packages: [
      { name: "Essentials", desc: "3-course Mediterranean", price: 90, min: 2, courses: 3, features: ["Menu consultation", "Grocery shopping", "Cooking & serving", "Kitchen cleanup"], popular: false, order: 1 },
      { name: "Signature", desc: "4-course Coastal Feast", price: 140, min: 4, courses: 4, features: ["Menu consultation", "Premium seafood", "Cooking & serving", "Kitchen cleanup", "Italian wine pairing"], popular: true, order: 2 },
    ]},
    { chefId: chefs[7]!.id, packages: [
      { name: "Essentials", desc: "3-course plant-based", price: 60, min: 2, courses: 3, features: ["Menu consultation", "Grocery shopping", "Cooking & serving", "Kitchen cleanup"], popular: true, order: 1 },
      { name: "Signature", desc: "4-course botanical feast", price: 90, min: 4, courses: 4, features: ["Menu consultation", "Premium organic produce", "Cooking & serving", "Kitchen cleanup", "Fermented sides"], popular: false, order: 2 },
    ]},
  ];

  for (const c of packageConfigs) {
    for (const p of c.packages) {
      await db.insert(schema.pricingPackages).values({
        id: uuid(), chefId: c.chefId, name: p.name, description: p.desc,
        pricePerPerson: p.price, minGuests: p.min, courses: p.courses,
        features: JSON.stringify(p.features), popular: p.popular,
        sortOrder: p.order, createdAt: now, updatedAt: now,
      });
    }
  }

  // Certifications
  const certs = [
    { chefId: chefs[0]!.id, name: "Le Cordon Bleu Diploma", issuer: "Le Cordon Bleu", year: 2014 },
    { chefId: chefs[0]!.id, name: "Michelin Star", issuer: "Michelin Guide", year: 2018 },
    { chefId: chefs[1]!.id, name: "Le Cordon Bleu Paris", issuer: "Le Cordon Bleu", year: 2016 },
    { chefId: chefs[1]!.id, name: "Best Pastry Chef", issuer: "World Gastronomy Awards", year: 2022 },
    { chefId: chefs[2]!.id, name: "Master of Indian Cuisine", issuer: "Indian Culinary Institute", year: 2015 },
    { chefId: chefs[3]!.id, name: "Traditional Mexican Cuisine", issuer: "Mexican Culinary Academy", year: 2010 },
    { chefId: chefs[4]!.id, name: "Master Sushi Chef", issuer: "Tokyo Sushi Academy", year: 2008 },
    { chefId: chefs[4]!.id, name: "Japanese Culinary Arts", issuer: "Japanese Government", year: 2012 },
    { chefId: chefs[6]!.id, name: "Mediterranean Cuisine Diploma", issuer: "Italian Culinary Institute", year: 2011 },
  ];
  for (const c of certs) {
    await db.insert(schema.certifications).values({ id: uuid(), chefId: c.chefId, name: c.name, issuer: c.issuer, year: c.year, createdAt: now });
  }

  // Experience
  const exps = [
    { chefId: chefs[0]!.id, role: "Executive Chef", place: "The Grand Bistro", start: 2019, end: null, desc: "Led a team of 15 chefs in a Michelin-starred restaurant.", order: 1 },
    { chefId: chefs[0]!.id, role: "Sous Chef", place: "Ristorante Milano", start: 2014, end: 2019, desc: "Managed daily operations and menu development.", order: 2 },
    { chefId: chefs[1]!.id, role: "Head Pastry Chef", place: "Le Château", start: 2020, end: null, desc: "Created award-winning pastry menus.", order: 1 },
    { chefId: chefs[1]!.id, role: "Pastry Chef", place: "Hotel de Paris", start: 2016, end: 2020, desc: "Specialized in French patisserie.", order: 2 },
    { chefId: chefs[2]!.id, role: "Head Chef", place: "Tandoor Palace", start: 2018, end: null, desc: "Leading Indian fusion kitchen.", order: 1 },
    { chefId: chefs[3]!.id, role: "Executive Chef", place: "Cantina Moderna", start: 2015, end: null, desc: "Award-winning Mexican cuisine.", order: 1 },
    { chefId: chefs[3]!.id, role: "Line Cook", place: "Taqueria El Original", start: 2008, end: 2015, desc: "Learned traditional Mexican techniques.", order: 2 },
    { chefId: chefs[4]!.id, role: "Master Sushi Chef", place: "Sushi Ginza", start: 2012, end: null, desc: "Head sushi chef at LA's premier omakase counter.", order: 1 },
    { chefId: chefs[4]!.id, role: "Sushi Apprentice", place: "Tsukiji Market - Sushi Dai", start: 2005, end: 2012, desc: "Traditional apprenticeship in Tokyo.", order: 2 },
    { chefId: chefs[5]!.id, role: "Private Chef", place: "Self-Employed", start: 2020, end: null, desc: "Farm-to-table private dining experiences.", order: 1 },
    { chefId: chefs[6]!.id, role: "Executive Chef", place: "Villa Mediterranea", start: 2016, end: null, desc: "Mediterranean coastal cuisine.", order: 1 },
    { chefId: chefs[7]!.id, role: "Plant-Based Chef", place: "Green Table LA", start: 2021, end: null, desc: "Creative vegan cuisine.", order: 1 },
  ];
  for (const e of exps) {
    await db.insert(schema.experience).values({
      id: uuid(), chefId: e.chefId, role: e.role, place: e.place,
      startYear: e.start, endYear: e.end, description: e.desc, sortOrder: e.order,
    });
  }

  // Portfolio images
  for (const chef of chefs) {
    for (let i = 0; i < 3; i++) {
      await db.insert(schema.portfolioImages).values({
        id: uuid(), chefId: chef.id,
        imageUrl: `https://images.unsplash.com/photo-${1555396273 + i * 10000}?w=800`,
        caption: `${chef.name}'s signature dish ${i + 1}`, sortOrder: i, createdAt: now,
      });
    }
  }

  // Reference data
  const cuisineRefs = ["Italian", "French", "Japanese", "Mexican", "Indian", "Chinese", "Thai", "Mediterranean", "American", "Vegan", "Seafood", "Fusion", "Korean", "Greek", "Spanish"];
  for (let i = 0; i < cuisineRefs.length; i++) {
    await db.insert(schema.cuisines).values({ id: uuid(), name: cuisineRefs[i]!, displayOrder: i });
  }

  const eventTypeRefs = [
    { name: "Private Dinner", desc: "An intimate dining experience at your home" },
    { name: "Wedding", desc: "Elegant multi-course dining for your special day" },
    { name: "Corporate Event", desc: "Professional catering for business functions" },
    { name: "Birthday Party", desc: "Celebrate with a custom menu" },
    { name: "Holiday Party", desc: "Festive dining for holiday gatherings" },
    { name: "Cooking Class", desc: "Learn from professional chefs" },
  ];
  for (let i = 0; i < eventTypeRefs.length; i++) {
    await db.insert(schema.eventTypes).values({ id: uuid(), name: eventTypeRefs[i]!.name, description: eventTypeRefs[i]!.desc, displayOrder: i });
  }

  // Testimonials
  const testimonials = [
    { name: "Jennifer Wallace", role: "Event Host", rating: 5, quote: "ChefConnect made our anniversary dinner unforgettable. Marco was incredible!" },
    { name: "David Park", role: "Wedding Planner", rating: 5, quote: "Sophie's pastry masterpiece was the highlight of our wedding reception. Absolutely stunning!" },
    { name: "Lisa Martinez", role: "Corporate Event Manager", rating: 4, quote: "Maria catered our company gala and exceeded all expectations. The mole was a hit!" },
    { name: "Alex Kim", role: "Food Enthusiast", rating: 5, quote: "Kenji's omakase experience transported us straight to Tokyo. Unforgettable evening." },
  ];
  const testimonialAvatars = [
    "https://ui-avatars.com/api/?name=Jennifer+Wallace&size=128&background=8B5CF6&color=fff&rounded=true&bold=true",
    "https://ui-avatars.com/api/?name=David+Park&size=128&background=10B981&color=fff&rounded=true&bold=true",
    "https://ui-avatars.com/api/?name=Lisa+Martinez&size=128&background=F59E0B&color=fff&rounded=true&bold=true",
    "https://ui-avatars.com/api/?name=Alex+Kim&size=128&background=3B82F6&color=fff&rounded=true&bold=true",
  ];
  for (let i = 0; i < testimonials.length; i++) {
    const t = testimonials[i]!;
    await db.insert(schema.testimonials).values({
      id: uuid(), name: t.name, role: t.role, rating: t.rating, quote: t.quote,
      displayOrder: i, active: true, createdAt: now, updatedAt: now,
      avatar: testimonialAvatars[i],
    });
  }

  // FAQs
  const faqs = [
    { q: "How do I book a chef?", a: "Browse available chefs, select your preferred chef and package, then follow the simple booking flow. You'll receive confirmation once the chef accepts." },
    { q: "What is the cancellation policy?", a: "Free cancellation up to 48 hours before the event. Cancellations within 48 hours may be subject to a fee." },
    { q: "How are prices calculated?", a: "The total includes the package price per person multiplied by guest count, plus a 10% service fee and 8% tax." },
    { q: "Can I customize the menu?", a: "Yes! During the booking process, you can discuss custom menu options with your chef. Our Signature and Luxe packages include custom menu consultations." },
    { q: "What areas do you serve?", a: "We currently serve major metropolitan areas including New York, Los Angeles, San Francisco, Chicago, Austin, Miami, and Portland, with more cities coming soon." },
    { q: "How are payments handled?", a: "Payments are processed securely through our platform. Full payment is required to confirm your booking. Refunds follow our cancellation policy." },
  ];
  for (let i = 0; i < faqs.length; i++) {
    const f = faqs[i]!;
    await db.insert(schema.faqs).values({
      id: uuid(), question: f.q, answer: f.a, displayOrder: i, active: true, createdAt: now, updatedAt: now,
    });
  }

  // Banner
  await db.insert(schema.banners).values({
    id: uuid(), title: "Book a World-Class Private Chef", subtitle: "From intimate dinners to grand celebrations — discover top-rated chefs in your city.",
    placement: "homepage_top", status: "active", displayOrder: 1, createdAt: now, updatedAt: now,
  });

  // Content settings
  await db.insert(schema.contentSettings).values({ id: uuid(), key: "homepage_headline", value: "Book a world-class private chef for any occasion", updatedAt: now });
  await db.insert(schema.contentSettings).values({ id: uuid(), key: "homepage_subheadline", value: "From intimate dinners to grand weddings — discover top-rated chefs.", updatedAt: now });

  // Sample bookings
  const bpkg1 = packageConfigs[0]!.packages[1]!;
  const bpkg2 = packageConfigs[1]!.packages[1]!;
  const bpkg3 = packageConfigs[4]!.packages[1]!;
  const samplePkgs = [
    { chefId: chefs[0]!.id, pkg: bpkg1 },
    { chefId: chefs[1]!.id, pkg: bpkg2 },
    { chefId: chefs[4]!.id, pkg: bpkg3 },
  ];

  for (let i = 0; i < samplePkgs.length; i++) {
    const sp = samplePkgs[i]!;
    const g = 6 + i * 2;
    const sub = sp.pkg.price * g;
    const fee = Math.round(sub * 0.1 * 100) / 100;
    const taxAmt = Math.round(sub * 0.08 * 100) / 100;
    const total = sub + fee + taxAmt;
    const bid = uuid();

    await db.insert(schema.bookings).values({
      id: bid, chefId: sp.chefId, customerId: customers[i % customers.length]!.id,
      packageId: uuid(), eventType: "Private Dinner",
      date: new Date(Date.now() + (i + 1) * 7 * 86400000).toISOString().split("T")[0]!,
      time: "7:00 PM", guests: g,
      address: JSON.stringify({ street: `${100 + i} Main St`, city: "New York", state: "NY", zip: "10001" }),
      specialRequirements: "Vegetarian options please", packageName: sp.pkg.name,
      subtotal: sub, serviceFee: fee, tax: taxAmt, total,
      status: i === 0 ? "confirmed" as const : "pending" as const, createdAt: now, updatedAt: now,
    });
  }

  // Sample reviews
  const reviewConfigs = [
    { chefId: chefs[0]!.id, customerIdx: 0, rating: 5, comment: "Absolutely phenomenal! Every course was a work of art. Marco is a true master of his craft." },
    { chefId: chefs[0]!.id, customerIdx: 1, rating: 4, comment: "Amazing Italian feast. The handmade pasta was incredible. Would definitely book again." },
    { chefId: chefs[1]!.id, customerIdx: 0, rating: 5, comment: "Sophie's French cuisine transported us to Paris. The soufflé was perfection!" },
    { chefId: chefs[4]!.id, customerIdx: 2, rating: 5, comment: "Best sushi experience outside of Japan. Kenji's attention to detail is unmatched." },
  ];

  for (let i = 0; i < reviewConfigs.length; i++) {
    const r = reviewConfigs[i]!;
    const rid = uuid();
    await db.insert(schema.reviews).values({
      id: rid, bookingId: uuid(), chefId: r.chefId, customerId: customers[r.customerIdx]!.id,
      authorName: customers[r.customerIdx]!.name, rating: r.rating, comment: r.comment,
      eventType: "Private Dinner", createdAt: new Date(Date.now() - (i + 1) * 86400000).toISOString(),
    });

    if (i < 2) {
      await db.insert(schema.reviewReplies).values({
        id: uuid(), reviewId: rid, chefId: r.chefId,
        text: "Thank you so much! It was a joy cooking for you. Looking forward to serving you again!",
        createdAt: new Date(Date.now() - i * 43200000).toISOString(),
      });
    }
  }

  // Update chef ratings
  for (const chef of chefs) {
    const [stats] = await db.select({
      avg: sql<number>`round(avg(rating), 1)`,
      count: sql<number>`count(*)`,
    }).from(schema.reviews).where(eq(schema.reviews.chefId, chef.id));

    if (stats && Number(stats.count) > 0) {
      await db.update(schema.chefs).set({ rating: stats.avg, reviewCount: Number(stats.count) }).where(eq(schema.chefs.id, chef.id));
    }
  }

  // Notifications
  await db.insert(schema.notifications).values({
    id: uuid(), userId: chefs[0]!.id, title: "New Booking Request",
    message: "You have a new booking request for Private Dinner", type: "booking",
    link: "/chef/bookings", createdAt: now,
  });
  await db.insert(schema.notifications).values({
    id: uuid(), userId: customers[0]!.id, title: "Booking Confirmed",
    message: "Marco Bellucci confirmed your Private Dinner", type: "booking",
    link: "/dashboard/bookings", createdAt: now,
  });

  // Favorites
  await db.insert(schema.favorites).values({ id: uuid(), customerId: customers[0]!.id, chefId: chefs[0]!.id, createdAt: now });
  await db.insert(schema.favorites).values({ id: uuid(), customerId: customers[0]!.id, chefId: chefs[1]!.id, createdAt: now });
  await db.insert(schema.favorites).values({ id: uuid(), customerId: customers[0]!.id, chefId: chefs[4]!.id, createdAt: now });

  // Chef availability
  for (const chef of chefs) {
    for (let d = 0; d < 14; d++) {
      const date = new Date(Date.now() + d * 86400000);
      const dateStr = date.toISOString().split("T")[0]!;
      const day = date.getDay();
      await db.insert(schema.chefAvailability).values({
        id: uuid(), chefId: chef.id, date: dateStr,
        blocked: day === 0,
        timeSlots: JSON.stringify(["5:00 PM", "6:00 PM", "7:00 PM", "8:00 PM"]),
      });
    }
  }

  console.log("Seeding complete!");
  console.log("");
  console.log("Test accounts:");
  console.log("  Admin: admin@chefconnect.com / admin123");
  console.log("  Customer: emma@example.com / password123");
  console.log("  Chef: marco@chefconnect.com / password123");
  console.log("");
  console.log(`  ${chefs.length} chefs created`);
  console.log(`  ${customers.length} customers created`);
}

main().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
