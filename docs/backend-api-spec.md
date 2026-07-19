# ChefConnect — Backend API Specification

> **Application:** ChefConnect (BookMyCheff) — A private chef marketplace  
> **Frontend:** Next.js 16 (App Router), React, Zustand, Tailwind CSS  
> **Purpose:** Replace all mock data with a real backend

---

## Table of Contents

1. [Entity List](#1-entity-list)
2. [Database Schema](#2-database-schema)
3. [Authentication Flow](#3-authentication-flow)
4. [File Uploads](#4-file-uploads)
5. [Realtime Features](#5-realtime-features)
6. [Third-party Integrations](#6-third-party-integrations)
7. [Assumptions](#7-assumptions)
8. [Complete API Reference](#8-complete-api-reference)
9. [API Summary Table](#9-api-summary-table)
10. [Recommended Build Order](#10-recommended-build-order)

---

## 1. Entity List

| Entity | Description |
|--------|-------------|
| **Users** | Customers, Chefs, and Admins registered on the platform |
| **Chefs** | Chef profiles (extends User with professional info) |
| **PricingPackages** | Service tiers offered by each chef (Essentials, Signature, Luxe) |
| **Certifications** | Chef certifications and credentials |
| **Experience** | Chef work history entries |
| **PortfolioImages** | Chef dish/food photos |
| **Bookings** | Customer bookings of a chef package for an event |
| **Payments** | Payment transactions per booking |
| **Reviews** | Customer reviews of completed bookings |
| **ReviewReplies** | Chef replies to reviews |
| **Favorites** | Customer saved/favorited chefs |
| **Conversations** | Chat threads between customer and chef |
| **Messages** | Individual chat messages (with optional attachments) |
| **Notifications** | In-app notifications for users |
| **Complaints** | Dispute reports (customer→chef or chef→customer) |
| **Cuisines** | Reference list of cuisine types |
| **EventTypes** | Reference list of event types |
| **Testimonials** | Landing page testimonials (admin-managed) |
| **FAQs** | Frequently asked questions (admin-managed) |
| **Banners** | Promotional banners (admin-managed) |
| **ContentSettings** | Homepage hero text and other CMS content |
| **ActivityLog** | Admin activity timeline entries |
| **ChefAvailability** | Chef calendar blocks and time slots |
| **OTPCodes** | Email verification codes |

---

## 2. Database Schema

### Users

```
Users
- id                  UUID (PK)
- name                VARCHAR(255) NOT NULL
- email               VARCHAR(255) NOT NULL UNIQUE
- passwordHash        VARCHAR(255) NOT NULL
- role                ENUM('customer','chef','admin') NOT NULL DEFAULT 'customer'
- avatar              TEXT (URL)
- phone               VARCHAR(50)
- location            VARCHAR(255)
- bio                 TEXT
- status              ENUM('active','blocked') NOT NULL DEFAULT 'active'
- verified            BOOLEAN DEFAULT false
- emailVerifiedAt     TIMESTAMP
- createdAt           TIMESTAMP DEFAULT NOW()
- updatedAt           TIMESTAMP DEFAULT NOW()

Index: email (UNIQUE)
Index: role
Index: status
```

### Chefs

```
Chefs
- id                  UUID (PK) FK → Users.id
- specialization      VARCHAR(255) NOT NULL
- coverImage          TEXT (URL)
- bio                 TEXT
- rating              DECIMAL(2,1) DEFAULT 0.0
- reviewCount         INTEGER DEFAULT 0
- experienceYears     INTEGER NOT NULL
- startingPrice       DECIMAL(10,2) NOT NULL
- location            VARCHAR(255) NOT NULL
- available           BOOLEAN DEFAULT true
- featured            BOOLEAN DEFAULT false
- verified            BOOLEAN DEFAULT false
- responseTime        VARCHAR(20) (e.g. "1h", "2h")
- completedEvents     INTEGER DEFAULT 0
- createdAt           TIMESTAMP DEFAULT NOW()
- updatedAt           TIMESTAMP DEFAULT NOW()

Index: location
Index: featured
Index: verified
Index: available
Index: (rating, reviewCount)
```

### ChefCuisines

```
ChefCuisines
- id                  UUID (PK)
- chefId              UUID FK → Chefs.id ON DELETE CASCADE
- cuisine             VARCHAR(100) NOT NULL

Index: (chefId, cuisine) UNIQUE
Index: cuisine
```

### ChefSpecialties

```
ChefSpecialties
- id                  UUID (PK)
- chefId              UUID FK → Chefs.id ON DELETE CASCADE
- name                VARCHAR(255) NOT NULL

Index: (chefId, name) UNIQUE
```

### ChefEventTypes

```
ChefEventTypes
- id                  UUID (PK)
- chefId              UUID FK → Chefs.id ON DELETE CASCADE
- eventType           VARCHAR(100) NOT NULL

Index: (chefId, eventType) UNIQUE
```

### PricingPackages

```
PricingPackages
- id                  UUID (PK)
- chefId              UUID FK → Chefs.id ON DELETE CASCADE
- name                VARCHAR(100) NOT NULL
- description         TEXT
- pricePerPerson      DECIMAL(10,2) NOT NULL
- minGuests           INTEGER NOT NULL
- courses             INTEGER NOT NULL
- features            JSON (array of strings)
- popular             BOOLEAN DEFAULT false
- sortOrder           INTEGER DEFAULT 0
- createdAt           TIMESTAMP DEFAULT NOW()
- updatedAt           TIMESTAMP DEFAULT NOW()

Index: chefId
```

### Certifications

```
Certifications
- id                  UUID (PK)
- chefId              UUID FK → Chefs.id ON DELETE CASCADE
- name                VARCHAR(255) NOT NULL
- issuer              VARCHAR(255) NOT NULL
- year                INTEGER NOT NULL
- fileUrl             TEXT (optional uploaded document)
- createdAt           TIMESTAMP DEFAULT NOW()

Index: chefId
```

### Experience

```
Experience
- id                  UUID (PK)
- chefId              UUID FK → Chefs.id ON DELETE CASCADE
- role                VARCHAR(255) NOT NULL
- place               VARCHAR(255) NOT NULL
- startYear           INTEGER NOT NULL
- endYear             INTEGER
- description         TEXT
- sortOrder           INTEGER DEFAULT 0

Index: chefId
```

### PortfolioImages

```
PortfolioImages
- id                  UUID (PK)
- chefId              UUID FK → Chefs.id ON DELETE CASCADE
- imageUrl            TEXT NOT NULL
- caption             VARCHAR(255)
- sortOrder           INTEGER DEFAULT 0
- createdAt           TIMESTAMP DEFAULT NOW()

Index: chefId
```

### Bookings

```
Bookings
- id                  UUID (PK)
- chefId              UUID FK → Chefs.id
- customerId          UUID FK → Users.id
- packageId           UUID FK → PricingPackages.id
- eventType           VARCHAR(100) NOT NULL
- date                DATE NOT NULL
- time                VARCHAR(20) NOT NULL
- guests              INTEGER NOT NULL
- address             JSON (street, city, state, zip)
- specialRequirements TEXT
- packageName         VARCHAR(100) (snapshot)
- subtotal            DECIMAL(10,2) NOT NULL
- serviceFee          DECIMAL(10,2) NOT NULL
- tax                 DECIMAL(10,2) NOT NULL
- total               DECIMAL(10,2) NOT NULL
- status              ENUM('pending','confirmed','completed','cancelled','rejected') DEFAULT 'pending'
- cancelledAt         TIMESTAMP
- cancelReason        TEXT
- createdAt           TIMESTAMP DEFAULT NOW()
- updatedAt           TIMESTAMP DEFAULT NOW()

Index: customerId
Index: chefId
Index: status
Index: date
Index: (chefId, status)
```

### Payments

```
Payments
- id                  UUID (PK)
- bookingId           UUID FK → Bookings.id
- customerId          UUID FK → Users.id
- chefId              UUID FK → Chefs.id
- amount              DECIMAL(10,2) NOT NULL
- platformFee         DECIMAL(10,2) NOT NULL
- chefPayout          DECIMAL(10,2) NOT NULL
- status              ENUM('pending','paid','refunded','failed') DEFAULT 'pending'
- method              VARCHAR(50) (e.g. "Visa •••• 4242")
- paymentIntentId     VARCHAR(255) (Stripe/Razorpay)
- invoiceUrl          TEXT (PDF download link)
- paidAt              TIMESTAMP
- refundedAt          TIMESTAMP
- createdAt           TIMESTAMP DEFAULT NOW()

Index: bookingId (UNIQUE)
Index: customerId
Index: chefId
```

### Reviews

```
Reviews
- id                  UUID (PK)
- bookingId           UUID FK → Bookings.id
- chefId              UUID FK → Chefs.id
- customerId          UUID FK → Users.id
- authorName          VARCHAR(255) NOT NULL
- authorAvatar        TEXT
- rating              INTEGER NOT NULL CHECK (1-5)
- eventType           VARCHAR(100)
- comment             TEXT NOT NULL
- createdAt           TIMESTAMP DEFAULT NOW()

Index: chefId
Index: customerId
Index: (chefId, rating)
UNIQUE: bookingId (one review per booking)
```

### ReviewReplies

```
ReviewReplies
- id                  UUID (PK)
- reviewId            UUID FK → Reviews.id ON DELETE CASCADE
- chefId              UUID FK → Chefs.id
- text                TEXT NOT NULL
- createdAt           TIMESTAMP DEFAULT NOW()

Index: reviewId (UNIQUE — one reply per review)
```

### Favorites

```
Favorites
- id                  UUID (PK)
- customerId          UUID FK → Users.id ON DELETE CASCADE
- chefId              UUID FK → Chefs.id ON DELETE CASCADE
- createdAt           TIMESTAMP DEFAULT NOW()

Index: (customerId, chefId) UNIQUE
```

### Conversations

```
Conversations
- id                  UUID (PK)
- chefId              UUID FK → Chefs.id
- customerId          UUID FK → Users.id
- bookingId           UUID FK → Bookings.id (optional context)
- lastMessage         TEXT
- lastTime            TIMESTAMP
- createdAt           TIMESTAMP DEFAULT NOW()
- updatedAt           TIMESTAMP DEFAULT NOW()

Index: (chefId, customerId) UNIQUE
Index: lastTime
```

### Messages

```
Messages
- id                  UUID (PK)
- conversationId      UUID FK → Conversations.id ON DELETE CASCADE
- senderId            UUID FK → Users.id
- text                TEXT NOT NULL
- attachmentUrl       TEXT (optional)
- attachmentName      VARCHAR(255) (optional)
- attachmentType      VARCHAR(100) (optional)
- readAt              TIMESTAMP
- createdAt           TIMESTAMP DEFAULT NOW()

Index: conversationId
Index: createdAt
```

### Notifications

```
Notifications
- id                  UUID (PK)
- userId              UUID FK → Users.id ON DELETE CASCADE
- title               VARCHAR(255) NOT NULL
- message             TEXT NOT NULL
- type                ENUM('booking','payment','message','system') NOT NULL
- read                BOOLEAN DEFAULT false
- link                TEXT (optional deep link)
- createdAt           TIMESTAMP DEFAULT NOW()

Index: userId
Index: (userId, read)
Index: createdAt
```

### Complaints

```
Complaints
- id                  UUID (PK)
- fromUserId          UUID FK → Users.id
- againstUserId       UUID FK → Users.id
- bookingId           UUID FK → Bookings.id (optional)
- subject             VARCHAR(255) NOT NULL
- description         TEXT NOT NULL
- category            ENUM('customer','chef') NOT NULL
- status              ENUM('open','in-progress','resolved') DEFAULT 'open'
- resolvedAt          TIMESTAMP
- createdAt           TIMESTAMP DEFAULT NOW()
- updatedAt           TIMESTAMP DEFAULT NOW()

Index: status
Index: category
```

### Cuisines (Reference)

```
Cuisines
- id                  UUID (PK)
- name                VARCHAR(100) NOT NULL UNIQUE
- displayOrder        INTEGER DEFAULT 0
```

### EventTypes (Reference)

```
EventTypes
- id                  UUID (PK)
- name                VARCHAR(100) NOT NULL UNIQUE
- description         TEXT
- displayOrder        INTEGER DEFAULT 0
```

### Testimonials

```
Testimonials
- id                  UUID (PK)
- name                VARCHAR(255) NOT NULL
- role                VARCHAR(255)
- avatar              TEXT (URL)
- rating              INTEGER DEFAULT 5
- quote               TEXT NOT NULL
- displayOrder        INTEGER DEFAULT 0
- active              BOOLEAN DEFAULT true
- createdAt           TIMESTAMP DEFAULT NOW()
- updatedAt           TIMESTAMP DEFAULT NOW()
```

### FAQs

```
FAQs
- id                  UUID (PK)
- question            TEXT NOT NULL
- answer              TEXT NOT NULL
- displayOrder        INTEGER DEFAULT 0
- active              BOOLEAN DEFAULT true
- createdAt           TIMESTAMP DEFAULT NOW()
- updatedAt           TIMESTAMP DEFAULT NOW()
```

### Banners

```
Banners
- id                  UUID (PK)
- title               VARCHAR(255) NOT NULL
- subtitle            TEXT
- imageUrl            TEXT
- linkUrl             TEXT
- placement           ENUM('homepage_top','homepage_middle','homepage_bottom')
- status              ENUM('active','draft') DEFAULT 'draft'
- displayOrder        INTEGER DEFAULT 0
- createdAt           TIMESTAMP DEFAULT NOW()
- updatedAt           TIMESTAMP DEFAULT NOW()
```

### ContentSettings

```
ContentSettings
- id                  UUID (PK)
- key                 VARCHAR(100) UNIQUE NOT NULL
- value               TEXT NOT NULL
- updatedAt           TIMESTAMP DEFAULT NOW()

Seed rows:
- 'homepage_headline' = 'Book a world-class private chef for any occasion'
- 'homepage_subheadline' = 'From intimate dinners to grand weddings — discover top-rated chefs.'
```

### ChefAvailability

```
ChefAvailability
- id                  UUID (PK)
- chefId              UUID FK → Chefs.id ON DELETE CASCADE
- date                DATE NOT NULL
- blocked             BOOLEAN DEFAULT false
- timeSlots           JSON (array of time strings, e.g. ["5:00 PM","6:30 PM"])

Index: (chefId, date) UNIQUE
```

### VerificationDocuments

```
VerificationDocuments
- id                  UUID (PK)
- chefId              UUID FK → Chefs.id ON DELETE CASCADE
- name                VARCHAR(255) NOT NULL (e.g. "Government ID")
- fileUrl             TEXT NOT NULL
- status              ENUM('pending','approved','rejected') DEFAULT 'pending'
- submittedAt         TIMESTAMP DEFAULT NOW()

Index: chefId
```

### ActivityLog

```
ActivityLog
- id                  UUID (PK)
- text                TEXT NOT NULL
- type                VARCHAR(50)
- userId              UUID FK → Users.id (nullable)
- createdAt           TIMESTAMP DEFAULT NOW()

Index: createdAt
```

### OTPCodes

```
OTPCodes
- id                  UUID (PK)
- email               VARCHAR(255) NOT NULL
- code                VARCHAR(6) NOT NULL
- type                ENUM('email_verification','password_reset') NOT NULL
- expiresAt           TIMESTAMP NOT NULL
- usedAt              TIMESTAMP
- createdAt           TIMESTAMP DEFAULT NOW()

Index: (email, code, type)
```

### PasswordResets

```
PasswordResets
- id                  UUID (PK)
- email               VARCHAR(255) NOT NULL
- token               VARCHAR(255) NOT NULL UNIQUE
- expiresAt           TIMESTAMP NOT NULL
- usedAt              TIMESTAMP
- createdAt           TIMESTAMP DEFAULT NOW()
```

---

## 3. Authentication Flow

### Registration

1. User fills name, email, password, selects role (customer | chef), accepts terms
2. `POST /api/auth/register` validates input, checks email uniqueness, hashes password, creates user
3. Backend generates 6-digit OTP, stores in `OTPCodes` table, sends email with OTP
4. Frontend redirects to `/verify-otp`
5. User enters 6-digit OTP, `POST /api/auth/verify-otp` validates code, marks `emailVerifiedAt`, returns JWT
6. User is redirected to appropriate dashboard

### Login

1. User enters email, password, selects role
2. `POST /api/auth/login` validates credentials, checks role matches, returns `{ accessToken, refreshToken, user }`
3. Access token stored in memory and `localStorage` as `chefconnect_token`
4. Refresh token stored in httpOnly cookie
5. Frontend redirects to role-based dashboard: `/dashboard` (customer), `/chef/dashboard` (chef), `/admin/dashboard` (admin)

### Token Refresh

- Axios interceptor on 401 calls `POST /api/auth/refresh` with refresh token
- Returns new access token
- If refresh fails, clear token, redirect to `/login`

### Logout

- `POST /api/auth/logout` invalidates refresh token
- Frontend clears local storage via `useAuthStore.logout()`

### Forgot Password

1. User enters email on `/forgot-password`
2. `POST /api/auth/forgot-password` sends email with password reset link containing token
3. User clicks link, frontend calls `POST /api/auth/reset-password` with token + new password

### Email Verification

- OTP-based: 6-digit code, 45-second resend timer
- `POST /api/auth/verify-otp` — verify email
- `POST /api/auth/resend-otp` — resend OTP (rate-limited)

### Social Login (Google / Apple)

- `POST /api/auth/social/google` — accepts Google ID token, creates or links user
- `POST /api/auth/social/apple` — accepts Apple identity token, creates or links user

### Endpoints

| Endpoint | Purpose |
|----------|---------|
| `POST /api/auth/register` | Create account |
| `POST /api/auth/login` | Sign in |
| `POST /api/auth/refresh` | Refresh access token |
| `POST /api/auth/logout` | Sign out |
| `POST /api/auth/verify-otp` | Verify email with OTP |
| `POST /api/auth/resend-otp` | Resend OTP |
| `POST /api/auth/forgot-password` | Send reset link |
| `POST /api/auth/reset-password` | Reset password with token |
| `POST /api/auth/social/google` | Google OAuth login |
| `POST /api/auth/social/apple` | Apple OAuth login |

---

## 4. File Uploads

### Upload Endpoints

| Endpoint | Storage | Accepted Types | Max Size | Screen |
|----------|---------|---------------|----------|--------|
| `POST /api/upload/avatar` | Cloudinary/S3 | JPEG, PNG, WebP | 5 MB | Profile pages |
| `POST /api/upload/cover` | Cloudinary/S3 | JPEG, PNG, WebP | 10 MB | Chef profile |
| `POST /api/upload/portfolio` | Cloudinary/S3 | JPEG, PNG, WebP | 10 MB each | Chef profile |
| `POST /api/upload/certification` | Cloudinary/S3 | PDF, JPEG, PNG | 10 MB | Chef profile |
| `POST /api/upload/document` | Cloudinary/S3 | PDF, JPEG, PNG | 10 MB | Chef verification |
| `POST /api/upload/message-attachment` | Cloudinary/S3 | Any | 25 MB | Chat |

### Upload Response

```json
{
  "url": "https://cdn.example.com/uploads/abc123.jpg",
  "name": "abc123.jpg",
  "size": 2048576,
  "mimeType": "image/jpeg"
}
```

### Implementation Notes

- All uploads use single `POST /api/upload` with a `type` query param to determine destination folder
- Files stored on Cloudinary or AWS S3 with CDN
- Generated filenames: `{entity}/{userId}/{uuid}-{original.ext}`
- Image transformations should be done via CDN (resize, crop, format)

---

## 5. Realtime Features

### WebSocket (Socket.io or similar)

| Feature | Namespace/Channel | Events |
|---------|------------------|--------|
| Chat messages | `/conversations/:id` | `message:new`, `message:read`, `typing:start`, `typing:stop` |
| Notifications | `/notifications/:userId` | `notification:new`, `notification:count` |
| Booking updates | `/bookings/:chefId` | `booking:new`, `booking:status` |

### Polling Fallback

- Chat: Long-polling every 3 seconds if WebSocket unavailable
- Notification count poll every 30 seconds (`GET /api/notifications/unread-count`)

---

## 6. Third-party Integrations

| Integration | Purpose | Backend Requirement |
|------------|---------|-------------------|
| **Stripe / Razorpay** | Payment processing | Create payment intent, handle webhooks for success/failure/refund |
| **Cloudinary / AWS S3** | File upload storage | Signed upload URLs, CDN delivery |
| **Resend / SendGrid / AWS SES** | Transactional emails | Registration OTP, password reset, booking confirmations, invoices |
| **Google OAuth** | Social login | Verify Google ID token, create/link user |
| **Apple OAuth** | Social login | Verify Apple identity token, create/link user |
| **Recharts** | Charts (frontend) | Backend provides aggregate data — no direct integration |

### Payment Webhooks

| Webhook | Action |
|---------|--------|
| `payment_intent.succeeded` | Create `Payment` record, update `Booking.status` to `confirmed`, send notifications |
| `payment_intent.payment_failed` | Update booking, notify customer |
| `charge.refunded` | Update payment status to `refunded` |

---

## 7. Assumptions

1. **Pagination**: Although the frontend currently renders all data without pagination, the backend should implement cursor-based pagination for all list endpoints for scalability. The frontend will be updated to use pagination once the backend is ready.

2. **Middleware/Guards**: The frontend does not implement route guards. The backend must enforce authorization. Each endpoint must verify:
   - User is authenticated (JWT validation)
   - User has the correct role for the endpoint
   - User owns the resource or is an admin

3. **Availability Management**: The frontend blocks/unblocks dates and toggles time slots locally. The backend should persist these to the `ChefAvailability` table and use them to:
   - Filter chefs by `available` status
   - Prevent booking on blocked dates
   - Show available time slots during booking

4. **Search**: The frontend searches by name, specialization, location, cuisines, and event types as a combined text match. The backend should implement full-text search across these fields.

5. **Booking Price Calculation**: The frontend computes `subtotal = pricePerPerson * guests`, `serviceFee = subtotal * 0.1`, `tax = subtotal * 0.08`, `total = subtotal + serviceFee + tax`. The backend must recompute and store all components.

6. **Invoices**: PDF invoices are referenced but not implemented. The backend should generate PDF invoices for each completed booking payment.

7. **Notification Badges**: Dashboard sidebars show badge counts (e.g. `badge: 2`). Backend must provide unread counts for messages and notifications per user.

8. **Cancellation Policy**: "Free cancellation up to 48h before" — the backend must enforce this policy when a user attempts to cancel a booking.

9. **Admin User Management**: Block/unblock toggles user `status` between `active` and `blocked`. Blocked users cannot log in.

10. **Export**: The chef earnings page has an "Export" button. Backend should generate CSV/PDF of payment records.

---

## 8. Complete API Reference

### 8.1 Authentication

---

#### POST /api/auth/register

**Purpose:** Create a new user account  
**Screen:** Register (`/register`)

**Request Body:**
```json
{
  "name": "Alex Johnson",
  "email": "alex@example.com",
  "password": "securePass123",
  "passwordConfirmation": "securePass123",
  "role": "customer",
  "acceptTerms": true
}
```

**Response (201):**
```json
{
  "message": "Account created. Please verify your email.",
  "email": "alex@example.com",
  "otpExpiresIn": 300
}
```

**Validation:**
- `name` required, min 2 chars
- `email` required, valid email, unique
- `password` required, min 6 chars
- `passwordConfirmation` must match password
- `role` must be one of `customer`, `chef`, `admin`
- `acceptTerms` must be true

**Business Logic:**
- Hash password with bcrypt (cost 12)
- Check email uniqueness
- Create `User` record with `role`, `status: active`, `verified: false`
- Generate 6-digit OTP, store in `OTPCodes` with 5-min expiry
- Send OTP email via transactional email provider
- If role is `chef`, also create `Chefs` record with default values

**Auth:** Public

**Database:** Users, OTPCodes, Chefs

**Errors:**
- 409 Conflict — Email already registered
- 422 Validation Error
- 500 Internal Server Error

---

#### POST /api/auth/verify-otp

**Purpose:** Verify email address with OTP code  
**Screen:** Verify OTP (`/verify-otp`)

**Request Body:**
```json
{
  "email": "alex@example.com",
  "code": "482916"
}
```

**Response (200):**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIs...",
  "refreshToken": "dGhpcyBpcyBhIHJlZnJl...",
  "expiresIn": 3600,
  "user": {
    "id": "uuid",
    "name": "Alex Johnson",
    "email": "alex@example.com",
    "role": "customer",
    "avatar": "https://cdn.example.com/avatars/uuid.jpg",
    "phone": null,
    "location": null,
    "createdAt": "2026-07-19T10:00:00.000Z"
  }
}
```

**Validation:**
- `email` required, valid email
- `code` required, exactly 6 digits

**Business Logic:**
- Find matching OTP record by email + code + type
- Check OTP not expired
- Check OTP not already used
- Mark OTP as used
- Set `user.emailVerifiedAt` and `user.verified = true`
- Generate JWT access token (1h) and refresh token (30d)
- Return tokens and user object

**Auth:** Public

**Database:** OTPCodes, Users

**Errors:**
- 400 Invalid or expired OTP
- 422 Validation Error

---

#### POST /api/auth/resend-otp

**Purpose:** Resend verification OTP  
**Screen:** Verify OTP (`/verify-otp`)

**Request Body:**
```json
{
  "email": "alex@example.com"
}
```

**Response (200):**
```json
{
  "message": "OTP resent to alex@example.com",
  "otpExpiresIn": 300
}
```

**Business Logic:**
- Rate limit: one resend per 60 seconds
- Invalidate previous unused OTPs for this email
- Generate new OTP, send email

**Auth:** Public

**Errors:**
- 429 Too Many Requests

---

#### POST /api/auth/login

**Purpose:** Authenticate user and return JWT tokens  
**Screen:** Login (`/login`)

**Request Body:**
```json
{
  "email": "alex@example.com",
  "password": "securePass123",
  "role": "customer"
}
```

**Response (200):**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIs...",
  "refreshToken": "dGhpcyBpcyBhIHJlZnJl...",
  "expiresIn": 3600,
  "user": {
    "id": "uuid",
    "name": "Alex Johnson",
    "email": "alex@example.com",
    "role": "customer",
    "avatar": "https://cdn.example.com/avatars/uuid.jpg",
    "phone": "+1 (555) 123-4567",
    "location": "New York, NY",
    "createdAt": "2026-07-19T10:00:00.000Z"
  }
}
```

**Validation:**
- `email` required, valid email
- `password` required, min 6 chars
- `role` must be one of `customer`, `chef`, `admin`

**Business Logic:**
- Find user by email
- Verify password with bcrypt
- Verify user `status` is `active` (not blocked)
- Verify user `role` matches requested role
- Generate JWT access token (1h) and refresh token (30d)
- Return tokens and user object (without passwordHash)

**Auth:** Public

**Database:** Users

**Errors:**
- 401 Invalid credentials
- 401 Account is blocked
- 422 Validation Error

---

#### POST /api/auth/refresh

**Purpose:** Refresh expired access token  
**Screen:** Any (Axios interceptor)

**Request Body:**
```json
{
  "refreshToken": "dGhpcyBpcyBhIHJlZnJl..."
}
```

**Response (200):**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIs...",
  "expiresIn": 3600
}
```

**Business Logic:**
- Validate refresh token
- Issue new access token
- Rotate refresh token (issue new, invalidate old)

**Auth:** Public (valid refresh token)

**Errors:**
- 401 Invalid or expired refresh token

---

#### POST /api/auth/logout

**Purpose:** Invalidate refresh token  
**Screen:** Navbar dropdown, Dashboard sidebar

**Request Headers:** `Authorization: Bearer <accessToken>`

**Request Body:**
```json
{
  "refreshToken": "dGhpcyBpcyBhIHJlZnJl..."
}
```

**Response (200):**
```json
{
  "message": "Logged out successfully"
}
```

**Business Logic:**
- Invalidate refresh token in database
- Client should clear `localStorage` token

**Auth:** Authenticated User

---

#### POST /api/auth/forgot-password

**Purpose:** Send password reset email  
**Screen:** Forgot Password (`/forgot-password`)

**Request Body:**
```json
{
  "email": "alex@example.com"
}
```

**Response (200):**
```json
{
  "message": "If that email is registered, a reset link has been sent."
}
```

**Business Logic:**
- Always return success (don't reveal if email exists)
- If email exists, generate reset token, store in `PasswordResets` with 1h expiry
- Send email with reset link containing token

**Auth:** Public

**Errors:**
- 422 Validation Error

---

#### POST /api/auth/reset-password

**Purpose:** Reset password using token from email  
**Screen:** Password reset page (linked from email)

**Request Body:**
```json
{
  "token": "reset-token-from-email",
  "password": "newSecurePass456",
  "passwordConfirmation": "newSecurePass456"
}
```

**Response (200):**
```json
{
  "message": "Password reset successfully"
}
```

**Business Logic:**
- Validate token exists, not expired, not used
- Hash new password
- Update user record
- Mark token as used
- Invalidate all refresh tokens for user

**Auth:** Public (valid reset token)

**Errors:**
- 400 Invalid or expired token
- 422 Validation Error

---

#### POST /api/auth/social/google

**Purpose:** Login or register with Google  
**Screen:** Login / Register

**Request Body:**
```json
{
  "idToken": "google-id-token",
  "role": "customer"
}
```

**Response (200):** Same as login response

**Business Logic:**
- Verify Google ID token
- Find user by email or create new
- Link Google account if new
- Return JWT tokens

**Auth:** Public

---

#### POST /api/auth/social/apple

**Purpose:** Login or register with Apple  
**Screen:** Login / Register

**Request Body:**
```json
{
  "identityToken": "apple-identity-token",
  "role": "customer"
}
```

**Response (200):** Same as login response

**Business Logic:**
- Verify Apple identity token
- Find user by email or create new
- Link Apple account if new
- Return JWT tokens

**Auth:** Public

---

### 8.2 Public / Browse

---

#### GET /api/chefs

**Purpose:** Search, filter, sort, and paginate chefs for the browse page  
**Screen:** Chefs Browse (`/chefs`), Homepage Hero (search)

**Query Parameters:**
| Param | Type | Default | Example |
|-------|------|---------|---------|
| `q` | string | — | "Italian" |
| `location` | string | — | "New York" |
| `cuisine` | string | — | "Italian" |
| `eventType` | string | — | "Wedding" |
| `cuisines[]` | string[] | — | `cuisines[]=Italian&cuisines[]=French` |
| `eventTypes[]` | string[] | — | `eventTypes[]=Wedding&eventTypes[]=Birthday%20Party` |
| `minRating` | number | 0 | 4 |
| `minExperience` | number | 0 | 5 |
| `priceMin` | number | 50 | 50 |
| `priceMax` | number | 250 | 200 |
| `availableOnly` | boolean | false | true |
| `featured` | boolean | — | true |
| `sort` | enum | `popularity` | `rating`, `price-asc`, `price-desc`, `popularity` |
| `page` | number | 1 | 1 |
| `limit` | number | 12 | 24 |

**Response (200):**
```json
{
  "data": [
    {
      "id": "uuid",
      "name": "Marco Bellucci",
      "avatar": "https://cdn.example.com/avatars/chef-1.jpg",
      "coverImage": "https://cdn.example.com/covers/chef-1.jpg",
      "specialization": "Italian Fine Dining",
      "rating": 4.8,
      "reviewCount": 86,
      "experienceYears": 12,
      "startingPrice": 85,
      "location": "New York, NY",
      "available": true,
      "featured": true,
      "verified": true,
      "cuisines": ["Italian", "Mediterranean"],
      "eventTypes": ["Wedding", "Private Dinner", "Corporate Event"],
      "completedEvents": 320,
      "responseTime": "1h"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 12,
    "total": 48,
    "totalPages": 4
  },
  "facets": {
    "cuisines": [
      { "name": "Italian", "count": 14 },
      { "name": "French", "count": 9 }
    ]
  }
}
```

**Business Logic:**
- Full-text search across `name`, `specialization`, `location`, `cuisines`, `eventTypes`
- Filter by cuisine(s), event type(s), rating, experience, price range, availability
- Sort by completedEvents (popularity), rating, price ASC/DESC
- Return cuisine facet counts for filter sidebar
- Cache for 60 seconds

**Auth:** Public

**Database:** Chefs, ChefCuisines, ChefEventTypes

---

#### GET /api/chefs/:id

**Purpose:** Get detailed chef profile  
**Screen:** Chef Detail (`/chefs/[id]`)

**URL Params:** `id` — Chef UUID

**Response (200):**
```json
{
  "id": "uuid",
  "name": "Marco Bellucci",
  "avatar": "https://cdn.example.com/avatars/chef-1.jpg",
  "coverImage": "https://cdn.example.com/covers/chef-1.jpg",
  "specialization": "Italian Fine Dining",
  "bio": "Marco Bellucci is an award-winning chef...",
  "cuisines": ["Italian", "Mediterranean"],
  "specialties": ["Handmade Pasta", "Truffle Dishes", "Wine Pairing", "Vegan Options"],
  "rating": 4.8,
  "reviewCount": 86,
  "experienceYears": 12,
  "startingPrice": 85,
  "location": "New York, NY",
  "available": true,
  "featured": true,
  "verified": true,
  "eventTypes": ["Wedding", "Private Dinner", "Corporate Event"],
  "responseTime": "1h",
  "completedEvents": 320,
  "packages": [
    {
      "id": "uuid",
      "name": "Essentials",
      "description": "A refined 3-course dinner",
      "pricePerPerson": 85,
      "minGuests": 2,
      "courses": 3,
      "features": ["Menu consultation", "Grocery shopping", "Cooking & serving", "Kitchen cleanup"],
      "popular": false
    }
  ],
  "certifications": [
    {
      "id": "uuid",
      "name": "Le Cordon Bleu Diploma",
      "issuer": "Le Cordon Bleu",
      "year": 2014
    }
  ],
  "experience": [
    {
      "id": "uuid",
      "role": "Executive Chef",
      "place": "The Grand Bistro",
      "startYear": 2019,
      "endYear": null,
      "description": "Led a team of 15..."
    }
  ],
  "portfolio": [
    "https://cdn.example.com/portfolio/dish1.jpg"
  ],
  "reviewStats": {
    "average": 4.8,
    "total": 86,
    "distribution": { "5": 60, "4": 20, "3": 4, "2": 2, "1": 0 }
  }
}
```

**Business Logic:**
- Compute `reviewStats.distribution` from reviews table
- Include only active packages sorted by `sortOrder`

**Auth:** Public

**Database:** Chefs, ChefCuisines, ChefSpecialties, ChefEventTypes, PricingPackages, Certifications, Experience, PortfolioImages, Reviews

**Errors:**
- 404 Not Found

---

#### GET /api/chefs/:id/reviews

**Purpose:** Get reviews for a chef  
**Screen:** Chef Detail — Reviews tab

**URL Params:** `id` — Chef UUID

**Query Parameters:**
| Param | Type | Default |
|-------|------|---------|
| `page` | number | 1 |
| `limit` | number | 10 |

**Response (200):**
```json
{
  "data": [
    {
      "id": "uuid",
      "chefId": "uuid",
      "author": "Emma Thompson",
      "avatar": "https://cdn.example.com/avatars/user-123.jpg",
      "rating": 5,
      "date": "2025-12-12T00:00:00.000Z",
      "eventType": "Private Dinner",
      "comment": "Absolutely phenomenal! Every course was a work of art.",
      "reply": {
        "text": "Thank you so much! It was a joy cooking for you.",
        "createdAt": "2025-12-13T00:00:00.000Z"
      }
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 48,
    "totalPages": 5
  }
}
```

**Auth:** Public

**Database:** Reviews, ReviewReplies, Users

---

#### GET /api/cuisines

**Purpose:** Get list of cuisines with chef counts  
**Screen:** Chefs Filter, Hero (cuisine dropdown), Popular Cuisines section

**Response (200):**
```json
{
  "data": [
    { "name": "Italian", "count": 128 },
    { "name": "French", "count": 96 }
  ]
}
```

**Business Logic:**
- Count chefs per cuisine from ChefCuisines join
- Cache for 5 minutes

**Auth:** Public

---

#### GET /api/event-types

**Purpose:** Get list of event types with descriptions  
**Screen:** Chefs Filter, Hero (event type dropdown), Booking wizard

**Response (200):**
```json
{
  "data": [
    { "name": "Birthday Party", "description": "Celebrate with a custom menu" },
    { "name": "Wedding", "description": "Elegant multi-course dining" }
  ]
}
```

**Auth:** Public

---

#### GET /api/testimonials

**Purpose:** Get active testimonials for landing page  
**Screen:** Homepage — Testimonials section

**Response (200):**
```json
{
  "data": [
    {
      "id": "uuid",
      "name": "Jennifer Wallace",
      "role": "Event Host",
      "avatar": "https://cdn.example.com/avatars/testimonial-1.jpg",
      "rating": 5,
      "quote": "ChefConnect made our anniversary dinner unforgettable."
    }
  ]
}
```

**Auth:** Public

---

#### GET /api/faqs

**Purpose:** Get active FAQs  
**Screen:** FAQ (`/faq`)

**Response (200):**
```json
{
  "data": [
    {
      "id": "uuid",
      "question": "How do I book a chef?",
      "answer": "Search, pick a chef and package, then follow the booking flow."
    }
  ]
}
```

**Auth:** Public

---

#### POST /api/contact

**Purpose:** Submit a contact form message  
**Screen:** Contact (`/contact`)

**Request Body:**
```json
{
  "name": "Alex Johnson",
  "email": "alex@example.com",
  "subject": "Booking question",
  "message": "I'd like to know more about..." 
}
```

**Response (200):**
```json
{
  "message": "Message sent. We'll get back to you within 24 hours."
}
```

**Business Logic:**
- Store message in database or send email to support
- Rate limit: max 3 per hour per email
- Send notification to admin email

**Auth:** Public

**Validation:**
- `name` required
- `email` required, valid email
- `subject` required
- `message` required, min 10 chars

---

### 8.3 Customer Dashboard

---

#### GET /api/bookings

**Purpose:** List current user's bookings  
**Screen:** Dashboard Overview, My Bookings (`/dashboard/bookings`), Booking History (`/dashboard/history`)

**Query Parameters:**
| Param | Type | Default | Description |
|-------|------|---------|-------------|
| `status` | string | — | Filter: `upcoming`, `past`, `cancelled`, or specific status |
| `sort` | string | `-date` | Sort by date |

**Response (200):**
```json
{
  "data": [
    {
      "id": "uuid",
      "chefId": "uuid",
      "chefName": "Marco Bellucci",
      "chefAvatar": "https://cdn.example.com/avatars/chef-1.jpg",
      "customerName": "Alex Johnson",
      "customerAvatar": "https://cdn.example.com/avatars/user-1.jpg",
      "eventType": "Private Dinner",
      "date": "2026-08-14",
      "time": "7:00 PM",
      "guests": 6,
      "address": "221B Baker St, New York, NY",
      "packageName": "Signature",
      "total": 690,
      "status": "confirmed",
      "createdAt": "2026-07-01T10:00:00.000Z"
    }
  ],
  "meta": {
    "total": 5,
    "upcoming": 2,
    "completed": 2,
    "cancelled": 1
  }
}
```

**Auth:** Authenticated User (customer)

**Database:** Bookings

---

#### GET /api/bookings/:id

**Purpose:** Get single booking details  
**Screen:** Booking confirmation, Booking detail (if exists)

**Auth:** Authenticated User (booking owner)

**Errors:**
- 404 Not Found
- 403 Forbidden (not your booking)

---

#### POST /api/bookings

**Purpose:** Create a new booking  
**Screen:** Booking Wizard (`/booking/[id]`)

**Request Body:**
```json
{
  "chefId": "uuid",
  "packageId": "uuid",
  "eventType": "Private Dinner",
  "date": "2026-08-14",
  "time": "7:00 PM",
  "guests": 6,
  "address": {
    "street": "221B Baker St",
    "city": "New York",
    "state": "NY",
    "zip": "10001"
  },
  "specialRequirements": "One guest is vegetarian.",
  "paymentMethodId": "pm_..." (from Stripe)
}
```

**Response (201):**
```json
{
  "id": "uuid",
  "status": "pending",
  "total": 690,
  "message": "Booking created. Complete payment to confirm."
}
```

**Validation:**
- `chefId` required, must reference existing verified chef
- `packageId` must belong to the chef
- `eventType` must be valid event type
- `date` must be in the future
- `time` must be valid time slot
- `guests` >= package.minGuests
- `address.street`, `.city`, `.zip` required

**Business Logic:**
- Calculate `subtotal = pricePerPerson * guests`
- Calculate `serviceFee = round(subtotal * 0.1)`
- Calculate `tax = round(subtotal * 0.08)`
- Calculate `total = subtotal + serviceFee + tax`
- Check chef is available on the date (not blocked, not vacation mode)
- Check no overlapping booking for chef at same date/time
- Create booking with `status: pending`
- Create payment record with `status: pending`
- Initialize conversation between customer and chef if none exists
- Create notification for chef about new booking request
- Return booking id for payment processing

**Auth:** Authenticated User (customer)

**Database:** Bookings, Payments, Conversations, Notifications, ChefAvailability

**Errors:**
- 400 Chef not available on that date
- 400 Package not found for this chef
- 409 Conflict — booking already exists for this time slot

---

#### PATCH /api/bookings/:id/cancel

**Purpose:** Cancel a booking  
**Screen:** Customer booking actions

**Request Body:**
```json
{
  "reason": "Change of plans"
}
```

**Response (200):**
```json
{
  "id": "uuid",
  "status": "cancelled",
  "refundAmount": 690,
  "message": "Booking cancelled. Refund will be processed within 5-7 business days."
}
```

**Business Logic:**
- Check cancellation policy: if within 48h of event, no refund
- Calculate refund based on policy
- Initiate refund via payment provider
- Update booking status to `cancelled`
- Update payment status to `refunded`
- Create notification for chef

**Auth:** Authenticated User (booking owner)

**Errors:**
- 400 Cannot cancel completed booking
- 400 Booking already cancelled

---

#### GET /api/payments

**Purpose:** List customer's payment transactions  
**Screen:** Payments (`/dashboard/payments`)

**Response (200):**
```json
{
  "data": [
    {
      "id": "uuid",
      "bookingId": "uuid",
      "description": "Private Dinner — Marco Bellucci",
      "amount": 690,
      "status": "paid",
      "date": "2026-07-01",
      "method": "Visa •••• 4242",
      "invoiceUrl": "https://api.chefconnect.com/payments/uuid/invoice"
    }
  ],
  "meta": {
    "totalPaid": 4460,
    "pending": 1750,
    "transactionCount": 5
  }
}
```

**Auth:** Authenticated User (customer)

---

#### GET /api/payments/:id/invoice

**Purpose:** Download invoice PDF  
**Screen:** Payments table — PDF button

**Response:** Binary PDF stream

**Headers:**
```
Content-Type: application/pdf
Content-Disposition: attachment; filename="invoice-{id}.pdf"
```

**Auth:** Authenticated User (payment owner)

---

#### GET /api/favorites

**Purpose:** List saved chefs  
**Screen:** Saved Chefs (`/dashboard/favorites`)

**Response (200):**
```json
{
  "data": [
    { "chefId": "uuid", "createdAt": "2026-06-01T00:00:00.000Z" }
  ]
}
```

**Auth:** Authenticated User (customer)

**Database:** Favorites

---

#### POST /api/favorites/:chefId

**Purpose:** Save a chef to favorites  
**Screen:** FavoriteButton (chef card, chef detail)

**URL Params:** `chefId` — Chef UUID

**Response (201):**
```json
{
  "message": "Chef added to favorites"
}
```

**Auth:** Authenticated User (customer)

---

#### DELETE /api/favorites/:chefId

**Purpose:** Remove a chef from favorites  
**Screen:** FavoriteButton (chef card, chef detail)

**URL Params:** `chefId` — Chef UUID

**Response (200):**
```json
{
  "message": "Chef removed from favorites"
}
```

**Auth:** Authenticated User (customer)

---

#### GET /api/reviews

**Purpose:** List current user's submitted reviews  
**Screen:** Reviews (`/dashboard/reviews`)

**Response (200):**
```json
{
  "data": [
    {
      "id": "uuid",
      "chefId": "uuid",
      "chefName": "Marco Bellucci",
      "chefAvatar": "https://cdn.example.com/avatars/chef-1.jpg",
      "rating": 5,
      "eventType": "Private Dinner",
      "comment": "Amazing experience!",
      "date": "2025-12-12T00:00:00.000Z"
    }
  ]
}
```

**Auth:** Authenticated User (customer)

---

#### POST /api/reviews

**Purpose:** Submit a review for a completed booking  
**Screen:** Reviews (`/dashboard/reviews`)

**Request Body:**
```json
{
  "bookingId": "uuid",
  "rating": 5,
  "comment": "Absolutely phenomenal! Every course was a work of art."
}
```

**Response (201):**
```json
{
  "id": "uuid",
  "message": "Review submitted successfully"
}
```

**Validation:**
- `bookingId` required, must be completed, owned by user
- `rating` required, integer 1-5
- `comment` required, min 10 chars
- One review per booking

**Business Logic:**
- Verify booking belongs to user and is completed
- Check no existing review for this booking
- Create review
- Recalculate chef `rating` and `reviewCount`

**Auth:** Authenticated User (customer)

**Errors:**
- 409 Already reviewed this booking
- 400 Booking not completed

---

#### GET /api/notifications

**Purpose:** List user's notifications  
**Screen:** Notifications (`/dashboard/notifications`), Chef Notifications (`/chef/notifications`)

**Query Parameters:**
| Param | Type | Default |
|-------|------|---------|
| `page` | number | 1 |
| `limit` | number | 20 |

**Response (200):**
```json
{
  "data": [
    {
      "id": "uuid",
      "title": "Booking Confirmed",
      "message": "Marco Bellucci confirmed your Private Dinner on Aug 14.",
      "type": "booking",
      "read": false,
      "createdAt": "2026-07-12T08:30:00.000Z"
    }
  ],
  "unreadCount": 2,
  "pagination": { "page": 1, "limit": 20, "total": 4 }
}
```

**Auth:** Authenticated User

---

#### GET /api/notifications/unread-count

**Purpose:** Get unread notification count (for badge)  
**Screen:** Dashboard sidebar, Navbar bell icon

**Response (200):**
```json
{
  "count": 2
}
```

**Auth:** Authenticated User

---

#### PATCH /api/notifications/read-all

**Purpose:** Mark all notifications as read  
**Screen:** Notifications — "Mark all read" button

**Response (200):**
```json
{
  "message": "All notifications marked as read"
}
```

**Auth:** Authenticated User

---

#### PATCH /api/notifications/:id/read

**Purpose:** Mark single notification as read  
**Screen:** Notifications list (click/tap)

**Auth:** Authenticated User

---

#### GET /api/profile

**Purpose:** Get current user's profile  
**Screen:** Profile (`/dashboard/profile`), Chef Profile (`/chef/profile`)

**Response (200):**
```json
{
  "id": "uuid",
  "name": "Alex Johnson",
  "email": "alex@example.com",
  "role": "customer",
  "avatar": "https://cdn.example.com/avatars/user-1.jpg",
  "phone": "+1 (555) 123-4567",
  "location": "New York, NY",
  "bio": "Food enthusiast and home cook.",
  "createdAt": "2026-07-19T10:00:00.000Z"
}
```

**Auth:** Authenticated User

---

#### PATCH /api/profile

**Purpose:** Update current user's profile  
**Screen:** Profile settings

**Request Body:**
```json
{
  "name": "Alex Johnson",
  "phone": "+1 (555) 123-4567",
  "location": "New York, NY",
  "bio": "Food enthusiast and home cook."
}
```

**Response (200):** Updated user object

**Auth:** Authenticated User

---

#### POST /api/profile/avatar

**Purpose:** Upload profile avatar  
**Screen:** Profile — Camera button

**Request:** Multipart form with `file` field

**Response (200):**
```json
{
  "avatar": "https://cdn.example.com/avatars/user-uuid.jpg"
}
```

**Auth:** Authenticated User

---

#### PATCH /api/settings/notifications

**Purpose:** Update notification preferences  
**Screen:** Settings (`/dashboard/settings`)

**Request Body:**
```json
{
  "email": true,
  "sms": false,
  "marketing": true,
  "push": true
}
```

**Response (200):**
```json
{
  "message": "Notification preferences updated"
}
```

**Auth:** Authenticated User

---

#### PATCH /api/settings/password

**Purpose:** Change password  
**Screen:** Settings — Security section

**Request Body:**
```json
{
  "currentPassword": "oldPass123",
  "newPassword": "newSecurePass456",
  "newPasswordConfirmation": "newSecurePass456"
}
```

**Response (200):**
```json
{
  "message": "Password updated successfully"
}
```

**Business Logic:**
- Verify current password
- Hash and save new password
- Invalidate all other sessions (refresh tokens)

**Auth:** Authenticated User

**Errors:**
- 400 Current password is incorrect

---

#### DELETE /api/profile

**Purpose:** Delete account  
**Screen:** Settings — Danger zone

**Response (200):**
```json
{
  "message": "Account deleted successfully"
}
```

**Business Logic:**
- Soft delete or hard delete user and associated data
- Cancel any pending bookings
- Process refunds if applicable

**Auth:** Authenticated User

---

#### GET /api/conversations

**Purpose:** List user's conversations  
**Screen:** Chat (`/dashboard/chat`)

**Response (200):**
```json
{
  "data": [
    {
      "id": "uuid",
      "name": "Marco Bellucci",
      "avatar": "https://cdn.example.com/avatars/chef-1.jpg",
      "online": true,
      "lastMessage": "Perfect, I'll bring the truffle oil!",
      "lastTime": "2026-07-12T09:15:00.000Z",
      "unread": 2
    }
  ]
}
```

**Auth:** Authenticated User

---

#### GET /api/conversations/:id

**Purpose:** Get conversation with messages  
**Screen:** Chat window

**URL Params:** `id` — Conversation UUID

**Query Parameters:**
| Param | Type | Default |
|-------|------|---------|
| `page` | number | 1 |
| `limit` | number | 50 |

**Response (200):**
```json
{
  "id": "uuid",
  "name": "Marco Bellucci",
  "avatar": "https://cdn.example.com/avatars/chef-1.jpg",
  "online": false,
  "messages": [
    {
      "id": "uuid",
      "conversationId": "uuid",
      "senderId": "chef-uuid",
      "text": "Hi Alex! Excited to cook for your dinner on the 14th.",
      "createdAt": "2026-07-12T09:00:00.000Z",
      "attachment": null
    }
  ]
}
```

**Auth:** Authenticated User (participant)

---

#### POST /api/conversations/:id/messages

**Purpose:** Send a message in a conversation  
**Screen:** Chat input

**URL Params:** `id` — Conversation UUID

**Request Body:**
```json
{
  "text": "Hi, I was wondering about...",
  "attachmentId": null
}
```

**Response (201):**
```json
{
  "id": "uuid",
  "conversationId": "uuid",
  "senderId": "user-uuid",
  "text": "Hi, I was wondering about...",
  "createdAt": "2026-07-12T10:00:00.000Z"
}
```

**Business Logic:**
- Emit WebSocket event to other participant
- Update conversation `lastMessage` and `lastTime`
- Increment recipient's `unread` count
- Create notification for recipient if offline

**Auth:** Authenticated User (participant)

---

#### POST /api/conversations/:id/read

**Purpose:** Mark conversation as read  
**Screen:** Chat — opening conversation

**Business Logic:**
- Reset `unread` count for user in this conversation
- Mark all unread messages as read

**Auth:** Authenticated User (participant)

---

### 8.4 Chef Dashboard

---

#### GET /api/chef/bookings

**Purpose:** List bookings for the authenticated chef  
**Screen:** Chef Bookings (`/chef/bookings`), Chef Dashboard (`/chef/dashboard`)

**Query Parameters:**
| Param | Type | Default |
|-------|------|---------|
| `status` | string | — |
| `page` | number | 1 |
| `limit` | number | 20 |

**Response (200):** Same as customer bookings list

**Auth:** Authenticated User (chef)

**Database:** Bookings

---

#### PATCH /api/chef/bookings/:id/accept

**Purpose:** Accept a pending booking  
**Screen:** Chef Bookings — Accept button

**Response (200):**
```json
{
  "id": "uuid",
  "status": "confirmed",
  "message": "Booking confirmed"
}
```

**Business Logic:**
- Verify booking belongs to this chef
- Verify status is `pending`
- Update to `confirmed`
- Create notification for customer

**Auth:** Authenticated User (chef)

**Errors:**
- 400 Booking already processed

---

#### PATCH /api/chef/bookings/:id/reject

**Purpose:** Reject a pending booking  
**Screen:** Chef Bookings — Reject button

**Request Body:**
```json
{
  "reason": "Unavailable on that date"
}
```

**Response (200):**
```json
{
  "id": "uuid",
  "status": "rejected",
  "message": "Booking rejected"
}
```

**Business Logic:**
- Verify booking belongs to this chef
- Update status to `rejected`
- Notify customer

**Auth:** Authenticated User (chef)

---

#### PATCH /api/chef/bookings/:id/complete

**Purpose:** Mark a confirmed booking as completed  
**Screen:** Chef Bookings — "Mark completed" button

**Response (200):**
```json
{
  "id": "uuid",
  "status": "completed"
}
```

**Business Logic:**
- Verify booking belongs to this chef
- Increment chef `completedEvents`
- Payment processing may be triggered

**Auth:** Authenticated User (chef)

---

#### GET /api/chef/availability

**Purpose:** Get chef's current availability settings  
**Screen:** Availability (`/chef/availability`)

**Response (200):**
```json
{
  "vacationMode": false,
  "blockedDates": ["2026-07-20", "2026-07-25"],
  "timeSlots": ["5:00 PM", "6:30 PM", "7:00 PM"],
  "currentMonth": {
    "year": 2026,
    "month": 7,
    "days": {
      "1": { "blocked": false, "slots": ["5:00 PM", "6:30 PM", "7:00 PM"] },
      "5": { "blocked": true, "slots": [] }
    }
  }
}
```

**Auth:** Authenticated User (chef)

---

#### PATCH /api/chef/availability

**Purpose:** Update chef availability  
**Screen:** Availability calendar

**Request Body:**
```json
{
  "vacationMode": false,
  "blockedDates": ["2026-07-20"],
  "timeSlots": ["5:00 PM", "6:30 PM", "7:00 PM"]
}
```

**Response (200):**
```json
{
  "message": "Availability updated"
}
```

**Business Logic:**
- If `vacationMode` is true, set `chef.available = false`
- Upsert ChefAvailability records for blocked dates
- Update default time slots
- Blocked dates should prevent new bookings

**Auth:** Authenticated User (chef)

---

#### GET /api/chef/dashboard/stats

**Purpose:** Get chef's dashboard statistics  
**Screen:** Chef Dashboard (`/chef/dashboard`)

**Response (200):**
```json
{
  "totalBookings": 12,
  "upcomingEvents": 3,
  "monthlyEarnings": 18500,
  "pendingRequests": 1,
  "revenueData": [
    { "month": "Jan", "revenue": 8200 },
    { "month": "Feb", "revenue": 9600 }
  ],
  "weeklyBookings": [
    { "day": "Mon", "bookings": 4 },
    { "day": "Tue", "bookings": 6 }
  ],
  "recentBookings": [],
  "activity": [
    { "id": "uuid", "text": "New booking from Emma Thompson", "time": "2026-07-12T09:15:00.000Z", "type": "booking" }
  ]
}
```

**Auth:** Authenticated User (chef)

---

#### GET /api/chef/earnings

**Purpose:** Get chef's earnings and payment records  
**Screen:** Earnings (`/chef/earnings`)

**Response (200):**
```json
{
  "totalEarnings": 91500,
  "availableBalance": 4820,
  "pendingPayout": 1750,
  "thisMonth": 18500,
  "revenueAnalytics": [
    { "month": "Jan", "revenue": 8200 }
  ],
  "paymentRecords": [
    {
      "id": "uuid",
      "description": "Private Dinner — Emma Thompson",
      "date": "2026-07-01",
      "amount": 690,
      "status": "paid",
      "invoiceUrl": "https://..."
    }
  ]
}
```

**Auth:** Authenticated User (chef)

---

#### GET /api/chef/profile

**Purpose:** Get chef's full profile (editable version)  
**Screen:** Chef Profile Management (`/chef/profile`)

**Response (200):** Same as `GET /api/chefs/:id` but includes editable fields and metadata

**Auth:** Authenticated User (chef)

---

#### PATCH /api/chef/profile

**Purpose:** Update chef's profile  
**Screen:** Chef Profile Management

**Request Body:**
```json
{
  "name": "Marco Bellucci",
  "specialization": "Italian Fine Dining",
  "location": "New York, NY",
  "bio": "Award-winning chef with 12 years of experience...",
  "displayName": "Marco Bellucci",
  "responseTime": "1h"
}
```

**Response (200):** Updated profile

**Auth:** Authenticated User (chef)

---

#### POST /api/chef/profile/avatar

**Purpose:** Upload chef avatar  
**Screen:** Chef Profile — Camera button

---

#### POST /api/chef/profile/cover

**Purpose:** Upload chef cover image  
**Screen:** Chef Profile — "Change cover" button

---

#### POST /api/chef/profile/portfolio

**Purpose:** Add portfolio images  
**Screen:** Chef Profile

**Request:** Multipart array of files

---

#### POST /api/chef/profile/specialties

**Purpose:** Add a specialty  
**Screen:** Chef Profile

**Request Body:**
```json
{
  "name": "Handmade Pasta"
}
```

**Auth:** Authenticated User (chef)

---

#### DELETE /api/chef/profile/specialties/:name

**Purpose:** Remove a specialty  
**Screen:** Chef Profile — X button on badge

**Auth:** Authenticated User (chef)

---

#### POST /api/chef/profile/cuisines

**Purpose:** Add a cuisine  
**Screen:** Chef Profile — "Add cuisine" button

**Request Body:**
```json
{
  "cuisine": "Italian"
}
```

**Auth:** Authenticated User (chef)

---

#### DELETE /api/chef/profile/cuisines/:cuisine

**Purpose:** Remove a cuisine  
**Screen:** Chef Profile

**Auth:** Authenticated User (chef)

---

#### POST /api/chef/profile/certifications

**Purpose:** Add a certification with optional document upload  
**Screen:** Chef Profile — Upload button

**Request:** Multipart with fields `name`, `issuer`, `year`, `file` (optional)

**Auth:** Authenticated User (chef)

---

#### POST /api/chef/profile/packages

**Purpose:** Add a pricing package  
**Screen:** Chef Profile — "Add package" button

**Request Body:**
```json
{
  "name": "Premium",
  "description": "5-course tasting menu",
  "pricePerPerson": 150,
  "minGuests": 4,
  "courses": 5,
  "features": ["Menu consultation", "Wine pairing"],
  "popular": false
}
```

**Auth:** Authenticated User (chef)

---

#### PATCH /api/chef/profile/packages/:id

**Purpose:** Update a pricing package

**Auth:** Authenticated User (chef)

---

#### DELETE /api/chef/profile/packages/:id

**Purpose:** Delete a pricing package

**Auth:** Authenticated User (chef)

---

#### POST /api/chef/profile/experience

**Purpose:** Add work experience entry

**Auth:** Authenticated User (chef)

---

#### DELETE /api/chef/profile/experience/:id

**Purpose:** Remove work experience entry

**Auth:** Authenticated User (chef)

---

#### GET /api/chef/reviews

**Purpose:** List chef's reviews  
**Screen:** Chef Reviews (`/chef/reviews`)

**Response (200):**
```json
{
  "data": [
    {
      "id": "uuid",
      "author": "Emma Thompson",
      "avatar": "https://cdn.example.com/avatars/user-123.jpg",
      "rating": 5,
      "date": "2025-12-12T00:00:00.000Z",
      "eventType": "Private Dinner",
      "comment": "Absolutely phenomenal!",
      "reply": null
    }
  ],
  "meta": {
    "averageRating": 4.8,
    "totalReviews": 48,
    "awaitingReply": 3
  }
}
```

**Auth:** Authenticated User (chef)

---

#### POST /api/chef/reviews/:id/reply

**Purpose:** Reply to a review  
**Screen:** Chef Reviews — Reply button

**Request Body:**
```json
{
  "text": "Thank you so much! It was a joy cooking for you."
}
```

**Response (201):**
```json
{
  "id": "uuid",
  "reviewId": "uuid",
  "text": "Thank you so much! It was a joy cooking for you.",
  "createdAt": "2026-07-13T00:00:00.000Z"
}
```

**Auth:** Authenticated User (chef, must own the chef profile this review belongs to)

---

### 8.5 Admin

---

#### GET /api/admin/dashboard/stats

**Purpose:** Get platform-level dashboard statistics  
**Screen:** Admin Dashboard (`/admin/dashboard`)

**Response (200):**
```json
{
  "totalUsers": 24812,
  "activeChefs": 1204,
  "platformRevenue": 315000,
  "totalBookings": 8940,
  "revenueGrowth": [
    { "month": "Jan", "revenue": 120000 }
  ],
  "eventBreakdown": [
    { "name": "Private Dinner", "value": 42 }
  ],
  "growthMetrics": {
    "newSignups30d": 3120,
    "chefApprovalRate": 87,
    "avgBookingValue": 842
  },
  "recentActivity": [
    { "id": "uuid", "text": "New booking from Emma Thompson", "time": "2026-07-12T09:15:00.000Z", "type": "booking" }
  ]
}
```

**Auth:** Admin

**Database:** Users, Chefs, Bookings, Payments, ActivityLog

---

#### GET /api/admin/analytics

**Purpose:** Get deep analytics data  
**Screen:** Analytics (`/admin/analytics`)

**Response (200):**
```json
{
  "monthlyActiveUsers": 18430,
  "chefUtilization": 72,
  "gmv30d": 892000,
  "conversionRate": 6.8,
  "revenueTrend": [],
  "weeklyBookings": [],
  "eventDistribution": []
}
```

**Auth:** Admin

---

#### GET /api/admin/users

**Purpose:** List all platform users  
**Screen:** Admin Users (`/admin/users`)

**Query Parameters:**
| Param | Type | Default |
|-------|------|---------|
| `q` | string | — |
| `status` | string | — |
| `role` | string | — |
| `page` | number | 1 |
| `limit` | number | 20 |

**Response (200):**
```json
{
  "data": [
    {
      "id": "uuid",
      "name": "Emma Thompson",
      "email": "emma@example.com",
      "role": "customer",
      "avatar": "https://cdn.example.com/avatars/user-21.jpg",
      "location": "New York, NY",
      "createdAt": "2025-01-12",
      "status": "active"
    }
  ],
  "pagination": { "page": 1, "limit": 20, "total": 105 }
}
```

**Auth:** Admin

---

#### PATCH /api/admin/users/:id/block

**Purpose:** Block a user  
**Screen:** Admin Users — Block button

**Response (200):**
```json
{
  "id": "uuid",
  "status": "blocked"
}
```

**Auth:** Admin

---

#### PATCH /api/admin/users/:id/unblock

**Purpose:** Unblock a user  
**Screen:** Admin Users — Unblock button

**Auth:** Admin

---

#### GET /api/admin/chefs

**Purpose:** List all chefs  
**Screen:** Admin Chefs (`/admin/chefs`)

**Response (200):**
```json
{
  "data": [
    {
      "id": "uuid",
      "name": "Marco Bellucci",
      "avatar": "https://cdn.example.com/avatars/chef-1.jpg",
      "specialization": "Italian Fine Dining",
      "location": "New York, NY",
      "rating": 4.8,
      "startingPrice": 85,
      "verified": true
    }
  ]
}
```

**Auth:** Admin

---

#### GET /api/admin/verification

**Purpose:** List pending chef verifications  
**Screen:** Admin Verification (`/admin/verification`)

**Response (200):**
```json
{
  "data": [
    {
      "id": "uuid",
      "name": "Marco Bellucci",
      "avatar": "https://cdn.example.com/avatars/chef-1.jpg",
      "specialization": "Italian Fine Dining",
      "location": "New York, NY",
      "submittedAt": "2026-07-08",
      "documents": [
        { "id": "uuid", "name": "Government ID", "fileUrl": "https://...", "status": "pending" },
        { "id": "uuid", "name": "Culinary Certificate", "fileUrl": "https://...", "status": "pending" }
      ]
    }
  ]
}
```

**Auth:** Admin

---

#### PATCH /api/admin/verification/:id/approve

**Purpose:** Approve a chef's verification  
**Screen:** Admin Verification — Approve button

**Response (200):**
```json
{
  "message": "Chef verified successfully"
}
```

**Business Logic:**
- Update `chef.verified = true`
- Create notification for chef
- Update all document statuses to `approved`
- Log to ActivityLog

**Auth:** Admin

---

#### PATCH /api/admin/verification/:id/reject

**Purpose:** Reject a chef's verification  
**Screen:** Admin Verification — Reject button

**Request Body:**
```json
{
  "reason": "Culinary certificate incomplete"
}
```

**Business Logic:**
- Update all document statuses to `rejected`
- Create notification for chef with reason
- Chef can resubmit documents

**Auth:** Admin

---

#### GET /api/admin/bookings

**Purpose:** List all platform bookings  
**Screen:** Admin Bookings (`/admin/bookings`)

**Query Parameters:**
| Param | Type | Default |
|-------|------|---------|
| `status` | string | `all` |
| `page` | number | 1 |
| `limit` | number | 20 |

**Response (200):**
```json
{
  "data": [
    {
      "id": "uuid",
      "eventType": "Private Dinner",
      "chefName": "Marco Bellucci",
      "customerName": "Emma Thompson",
      "date": "2026-08-14",
      "total": 690,
      "status": "confirmed"
    }
  ],
  "meta": {
    "total": 45,
    "confirmed": 18,
    "pending": 8,
    "completed": 14,
    "cancelled": 5
  }
}
```

**Auth:** Admin

---

#### GET /api/admin/complaints

**Purpose:** List all complaints  
**Screen:** Admin Complaints (`/admin/complaints`)

**Query Parameters:**
| Param | Type | Default |
|-------|------|---------|
| `category` | string | `all` |
| `status` | string | — |
| `page` | number | 1 |
| `limit` | number | 20 |

**Response (200):**
```json
{
  "data": [
    {
      "id": "uuid",
      "from": "Emma Thompson",
      "against": "Carlos Mendez",
      "subject": "Late arrival for event",
      "category": "customer",
      "status": "open",
      "date": "2026-07-09",
      "description": "Chef arrived 45 minutes late..."
    }
  ]
}
```

**Auth:** Admin

---

#### PATCH /api/admin/complaints/:id/status

**Purpose:** Advance complaint status  
**Screen:** Admin Complaints — "Start review" / "Mark resolved"

**Request Body:**
```json
{
  "status": "in-progress"
}
```

**Response (200):**
```json
{
  "id": "uuid",
  "status": "in-progress"
}
```

**Business Logic:**
- Status progression: `open` → `in-progress` → `resolved`
- Cannot go backwards
- When resolved, set `resolvedAt` timestamp
- Notify involved parties

**Auth:** Admin

---

#### GET /api/admin/content/homepage

**Purpose:** Get homepage hero content  
**Screen:** Admin Content — Homepage tab

**Response (200):**
```json
{
  "headline": "Book a world-class private chef for any occasion",
  "subheadline": "From intimate dinners to grand weddings — discover top-rated chefs."
}
```

**Auth:** Admin

---

#### PATCH /api/admin/content/homepage

**Purpose:** Update homepage hero content  
**Screen:** Admin Content — Homepage tab

**Request Body:**
```json
{
  "headline": "New headline text",
  "subheadline": "New subheadline text"
}
```

**Auth:** Admin

---

#### GET /api/admin/content/faqs

**Purpose:** List all FAQs  
**Screen:** Admin Content — FAQ tab

**Response (200):**
```json
{
  "data": [
    { "id": "uuid", "question": "How do I book a chef?", "answer": "Search, pick a chef...", "displayOrder": 1 }
  ]
}
```

**Auth:** Admin

---

#### POST /api/admin/content/faqs

**Purpose:** Create a new FAQ  
**Screen:** Admin Content — "Add FAQ" button

**Auth:** Admin

---

#### PATCH /api/admin/content/faqs/:id

**Purpose:** Update a FAQ  
**Screen:** Admin Content — Edit icon

**Auth:** Admin

---

#### DELETE /api/admin/content/faqs/:id

**Purpose:** Delete a FAQ  
**Screen:** Admin Content — Trash icon

**Auth:** Admin

---

#### GET /api/admin/content/testimonials

**Purpose:** List all testimonials  
**Screen:** Admin Content — Testimonials tab

**Auth:** Admin

---

#### POST /api/admin/content/testimonials

**Purpose:** Create a testimonial  
**Screen:** Admin Content — "Add testimonial" button

**Auth:** Admin

---

#### PATCH /api/admin/content/testimonials/:id

**Purpose:** Update a testimonial  
**Screen:** Admin Content — Edit icon

**Auth:** Admin

---

#### DELETE /api/admin/content/testimonials/:id

**Purpose:** Delete a testimonial  
**Screen:** Admin Content — Trash icon

**Auth:** Admin

---

#### GET /api/admin/content/banners

**Purpose:** List all promotional banners  
**Screen:** Admin Content — Banners tab

**Auth:** Admin

---

#### POST /api/admin/content/banners

**Purpose:** Create a banner  
**Screen:** Admin Content — "New banner" button

**Auth:** Admin

---

#### PATCH /api/admin/content/banners/:id

**Purpose:** Update a banner  
**Screen:** Admin Content — Edit icon

**Auth:** Admin

---

#### DELETE /api/admin/content/banners/:id

**Purpose:** Delete a banner  
**Screen:** Admin Content — Trash icon

**Auth:** Admin

---

### 8.6 Upload

---

#### POST /api/upload

**Purpose:** Generic file upload endpoint  
**Screen:** Multiple (avatar, cover, portfolio, certifications, chat attachments)

**Query Parameters:**
| Param | Type | Description |
|-------|------|-------------|
| `type` | string | One of: `avatar`, `cover`, `portfolio`, `certification`, `document`, `message-attachment` |

**Request:** Multipart form with `file` field

**Response (200):**
```json
{
  "url": "https://cdn.example.com/uploads/avatars/user-uuid/abc123.jpg",
  "name": "abc123.jpg",
  "size": 204800,
  "mimeType": "image/jpeg",
  "id": "uuid"
}
```

**Validation:**
- File size limits vary by type (see [File Uploads](#4-file-uploads))
- File type validation based on `type` param
- Max 5 files per request for portfolio

**Auth:** Authenticated User

**Storage:** Cloudinary or AWS S3 with CDN

---

## 9. API Summary Table

| Method | Endpoint | Screen | Purpose | Auth |
|--------|----------|--------|---------|------|
| POST | `/api/auth/register` | Register | Create account | Public |
| POST | `/api/auth/verify-otp` | Verify OTP | Verify email | Public |
| POST | `/api/auth/resend-otp` | Verify OTP | Resend OTP | Public |
| POST | `/api/auth/login` | Login | Sign in | Public |
| POST | `/api/auth/refresh` | Any | Refresh token | Public* |
| POST | `/api/auth/logout` | Any | Sign out | Auth |
| POST | `/api/auth/forgot-password` | Forgot Password | Send reset link | Public |
| POST | `/api/auth/reset-password` | (email link) | Reset password | Public* |
| POST | `/api/auth/social/google` | Login/Register | Google OAuth | Public |
| POST | `/api/auth/social/apple` | Login/Register | Apple OAuth | Public |
| GET | `/api/chefs` | Chefs Browse, Hero | Search + filter chefs | Public |
| GET | `/api/chefs/:id` | Chef Detail | Chef profile | Public |
| GET | `/api/chefs/:id/reviews` | Chef Detail | Chef reviews | Public |
| GET | `/api/cuisines` | Hero, Filters | Cuisine list | Public |
| GET | `/api/event-types` | Hero, Filters, Booking | Event types | Public |
| GET | `/api/testimonials` | Homepage | Testimonials | Public |
| GET | `/api/faqs` | FAQ | FAQs | Public |
| POST | `/api/contact` | Contact | Contact form | Public |
| POST | `/api/upload` | Profile, Chat, Chef Profile | File upload | Auth |
| GET | `/api/profile` | Profile | Get my profile | Auth |
| PATCH | `/api/profile` | Profile | Update profile | Auth |
| POST | `/api/profile/avatar` | Profile | Upload avatar | Auth |
| GET | `/api/bookings` | Dashboard, My Bookings, History | List my bookings | Auth |
| GET | `/api/bookings/:id` | Booking detail | Single booking | Auth |
| POST | `/api/bookings` | Booking Wizard | Create booking | Auth |
| PATCH | `/api/bookings/:id/cancel` | Booking card | Cancel booking | Auth |
| GET | `/api/payments` | Payments | List payments | Auth |
| GET | `/api/payments/:id/invoice` | Payments | Download invoice PDF | Auth |
| GET | `/api/favorites` | Saved Chefs | List favorites | Auth |
| POST | `/api/favorites/:chefId` | Chef card, detail | Save favorite | Auth |
| DELETE | `/api/favorites/:chefId` | Chef card, detail | Remove favorite | Auth |
| GET | `/api/reviews` | Reviews | My reviews | Auth |
| POST | `/api/reviews` | Reviews | Submit review | Auth |
| GET | `/api/notifications` | Notifications | List notifications | Auth |
| GET | `/api/notifications/unread-count` | Sidebar, Navbar | Badge count | Auth |
| PATCH | `/api/notifications/read-all` | Notifications | Mark all read | Auth |
| PATCH | `/api/notifications/:id/read` | Notifications | Mark one read | Auth |
| GET | `/api/conversations` | Chat | List conversations | Auth |
| GET | `/api/conversations/:id` | Chat | Conversation messages | Auth |
| POST | `/api/conversations/:id/messages` | Chat | Send message | Auth |
| POST | `/api/conversations/:id/read` | Chat | Mark read | Auth |
| PATCH | `/api/settings/notifications` | Settings | Update notif prefs | Auth |
| PATCH | `/api/settings/password` | Settings | Change password | Auth |
| DELETE | `/api/profile` | Settings | Delete account | Auth |
| GET | `/api/chef/bookings` | Chef Bookings | Chef booking list | Chef |
| PATCH | `/api/chef/bookings/:id/accept` | Chef Bookings | Accept booking | Chef |
| PATCH | `/api/chef/bookings/:id/reject` | Chef Bookings | Reject booking | Chef |
| PATCH | `/api/chef/bookings/:id/complete` | Chef Bookings | Complete booking | Chef |
| GET | `/api/chef/availability` | Availability | Get availability | Chef |
| PATCH | `/api/chef/availability` | Availability | Update availability | Chef |
| GET | `/api/chef/dashboard/stats` | Chef Dashboard | Dashboard stats | Chef |
| GET | `/api/chef/earnings` | Earnings | Earnings + payments | Chef |
| GET | `/api/chef/profile` | Chef Profile | Get editable profile | Chef |
| PATCH | `/api/chef/profile` | Chef Profile | Update profile | Chef |
| POST | `/api/chef/profile/avatar` | Chef Profile | Upload avatar | Chef |
| POST | `/api/chef/profile/cover` | Chef Profile | Upload cover | Chef |
| POST | `/api/chef/profile/portfolio` | Chef Profile | Add portfolio images | Chef |
| POST | `/api/chef/profile/specialties` | Chef Profile | Add specialty | Chef |
| DELETE | `/api/chef/profile/specialties/:name` | Chef Profile | Remove specialty | Chef |
| POST | `/api/chef/profile/cuisines` | Chef Profile | Add cuisine | Chef |
| DELETE | `/api/chef/profile/cuisines/:cuisine` | Chef Profile | Remove cuisine | Chef |
| POST | `/api/chef/profile/certifications` | Chef Profile | Add certification | Chef |
| POST | `/api/chef/profile/packages` | Chef Profile | Add package | Chef |
| PATCH | `/api/chef/profile/packages/:id` | Chef Profile | Update package | Chef |
| DELETE | `/api/chef/profile/packages/:id` | Chef Profile | Delete package | Chef |
| POST | `/api/chef/profile/experience` | Chef Profile | Add experience | Chef |
| DELETE | `/api/chef/profile/experience/:id` | Chef Profile | Remove experience | Chef |
| GET | `/api/chef/reviews` | Chef Reviews | Chef reviews | Chef |
| POST | `/api/chef/reviews/:id/reply` | Chef Reviews | Reply to review | Chef |
| GET | `/api/admin/dashboard/stats` | Admin Dashboard | Platform stats | Admin |
| GET | `/api/admin/analytics` | Analytics | Deep analytics | Admin |
| GET | `/api/admin/users` | Admin Users | List users | Admin |
| PATCH | `/api/admin/users/:id/block` | Admin Users | Block user | Admin |
| PATCH | `/api/admin/users/:id/unblock` | Admin Users | Unblock user | Admin |
| GET | `/api/admin/chefs` | Admin Chefs | List chefs | Admin |
| GET | `/api/admin/verification` | Verification | Pending verifications | Admin |
| PATCH | `/api/admin/verification/:id/approve` | Verification | Approve chef | Admin |
| PATCH | `/api/admin/verification/:id/reject` | Verification | Reject chef | Admin |
| GET | `/api/admin/bookings` | Admin Bookings | All bookings | Admin |
| GET | `/api/admin/complaints` | Complaints | List complaints | Admin |
| PATCH | `/api/admin/complaints/:id/status` | Complaints | Update status | Admin |
| GET | `/api/admin/content/homepage` | Content | Get hero content | Admin |
| PATCH | `/api/admin/content/homepage` | Content | Update hero content | Admin |
| GET | `/api/admin/content/faqs` | Content | List FAQs | Admin |
| POST | `/api/admin/content/faqs` | Content | Create FAQ | Admin |
| PATCH | `/api/admin/content/faqs/:id` | Content | Update FAQ | Admin |
| DELETE | `/api/admin/content/faqs/:id` | Content | Delete FAQ | Admin |
| GET | `/api/admin/content/testimonials` | Content | List testimonials | Admin |
| POST | `/api/admin/content/testimonials` | Content | Create testimonial | Admin |
| PATCH | `/api/admin/content/testimonials/:id` | Content | Update testimonial | Admin |
| DELETE | `/api/admin/content/testimonials/:id` | Content | Delete testimonial | Admin |
| GET | `/api/admin/content/banners` | Content | List banners | Admin |
| POST | `/api/admin/content/banners` | Content | Create banner | Admin |
| PATCH | `/api/admin/content/banners/:id` | Content | Update banner | Admin |
| DELETE | `/api/admin/content/banners/:id` | Content | Delete banner | Admin |

---

## 10. Recommended Build Order

### Phase 1 — Foundation (Week 1-2)

| Priority | Endpoints | Reason |
|----------|-----------|--------|
| 1 | `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/refresh`, `POST /api/auth/logout` | Authentication is prerequisite for everything |
| 2 | `POST /api/auth/verify-otp`, `POST /api/auth/resend-otp` | Complete registration flow |
| 3 | `GET /api/profile`, `PATCH /api/profile` | User must see and edit their own info |
| 4 | `POST /api/upload` | Required for avatars and profile images |

### Phase 2 — Core Browse & Booking (Week 3-4)

| Priority | Endpoints | Reason |
|----------|-----------|--------|
| 5 | `GET /api/chefs`, `GET /api/chefs/:id` | Primary browse experience |
| 6 | `GET /api/cuisines`, `GET /api/event-types` | Filter data |
| 7 | `POST /api/bookings`, `PATCH /api/bookings/:id/cancel` | Core booking flow |
| 8 | `GET /api/bookings` | Must see bookings after creating |
| 9 | `GET /api/chef/bookings`, `PATCH /api/chef/bookings/:id/accept`, `.../reject`, `.../complete` | Chef must manage bookings |

### Phase 3 — Payments & Reviews (Week 5)

| Priority | Endpoints | Reason |
|----------|-----------|--------|
| 10 | `GET /api/payments`, `GET /api/payments/:id/invoice` | Payment records |
| 11 | Stripe/Razorpay integration + webhook | Payment processing |
| 12 | `POST /api/reviews`, `GET /api/reviews` | Review flow |
| 13 | `POST /api/chef/reviews/:id/reply` | Chef reply flow |

### Phase 4 — Chat & Notifications (Week 6)

| Priority | Endpoints | Reason |
|----------|-----------|--------|
| 14 | `GET /api/conversations`, `GET /api/conversations/:id` | Chat list + history |
| 15 | `POST /api/conversations/:id/messages` | Send messages |
| 16 | WebSocket setup for real-time chat | Real-time messaging |
| 17 | `GET /api/notifications`, `PATCH /api/notifications/read-all` | Notification system |

### Phase 5 — Chef Profile & Availability (Week 7)

| Priority | Endpoints | Reason |
|----------|-----------|--------|
| 18 | `GET /api/chef/profile`, `PATCH /api/chef/profile` | Chef profile management |
| 19 | `GET /api/chef/availability`, `PATCH /api/chef/availability` | Availability management |
| 20 | Chef profile sub-endpoints (specialties, cuisines, packages, etc.) | Full profile editing |
| 21 | `GET /api/chef/dashboard/stats`, `GET /api/chef/earnings` | Chef analytics |

### Phase 6 — Admin (Week 8)

| Priority | Endpoints | Reason |
|----------|-----------|--------|
| 22 | `GET /api/admin/dashboard/stats`, `GET /api/admin/analytics` | Admin overview |
| 23 | `GET /api/admin/users`, `PATCH /api/admin/users/:id/block`, `.../unblock` | User management |
| 24 | `GET /api/admin/chefs`, `GET /api/admin/verification`, approve/reject | Chef management |
| 25 | `GET /api/admin/bookings` | Booking monitoring |
| 26 | `GET /api/admin/complaints`, `PATCH /api/admin/complaints/:id/status` | Complaint management |
| 27 | Admin content management endpoints | CMS |

### Phase 7 — Polish (Week 9+)

| Priority | Endpoints | Reason |
|----------|-----------|--------|
| 28 | `POST /api/auth/forgot-password`, `POST /api/auth/reset-password` | Password recovery |
| 29 | `POST /api/auth/social/google`, `POST /api/auth/social/apple` | Social login |
| 30 | `PATCH /api/settings/notifications`, `PATCH /api/settings/password`, `DELETE /api/profile` | Settings |
| 31 | `POST /api/contact` | Contact form |
| 32 | `GET /api/testimonials`, `GET /api/faqs` | Public content |

---

> **End of Specification**
