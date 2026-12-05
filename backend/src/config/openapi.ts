
const errorResponse = {
  type: "object",
  properties: {
    success: { type: "boolean", example: false },
    message: { type: "string", example: "Unable to process request." },
  },
};

const successResponse = {
  type: "object",
  properties: {
    success: { type: "boolean", example: true },
    message: { type: "string" },
    count: { type: "integer" },
    showId: { type: "integer" },
    data: {
      oneOf: [
        { type: "object", additionalProperties: true },
        {
          type: "array",
          items: {
            type: "object",
            additionalProperties: true,
          },
        },
      ],
    },
  },
};

const openApiDocument = {
  openapi: "3.1.0",

  info: {
    title: "Star Cineplex API",
    version: "1.0.0",
    description: `
# Star Cineplex Backend API

API documentation for the Star Cineplex movie ticket booking application.

## Features
- User registration and login
- JWT authentication
- Movie catalogue
- Theatre information
- Movie showtimes
- Seat availability
- Movie ticket bookings
- Razorpay payment integration

## Authentication
Protected endpoints use JWT Bearer authentication.

1. Register or login using the Authentication endpoints.
2. Copy the returned token.
3. Click the Authorize button.
4. Enter your JWT token.

The payment endpoints support both guest users and authenticated users.
    `,
  },

  servers: [
  {
    url: "http://localhost:5000",
    description: "Local development server",
  },
  {
    url: "https://star-cineplex-backend.onrender.com",
    description: "Production server on Render",
  },
],
  tags: [
    {
      name: "Health",
      description: "Backend server health",
    },
    {
      name: "Authentication",
      description: "User registration, login and profile",
    },
    {
      name: "Movies",
      description: "Movie catalogue",
    },
    {
      name: "Theatres",
      description: "Theatre information",
    },
    {
      name: "Shows",
      description: "Movie showtimes",
    },
    {
      name: "Seats",
      description: "Seat availability and pricing",
    },
    {
      name: "Bookings",
      description: "Ticket booking information",
    },
    {
      name: "Payments",
      description: "Razorpay payment operations",
    },
  ],

  paths: {
    // ----------------------------------
    // HEALTH
    // ----------------------------------

    "/api/health": {
      get: {
        tags: ["Health"],
        summary: "Check backend health",
        operationId: "getHealth",

        responses: {
          "200": {
            description: "Backend is running successfully",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: {
                      type: "string",
                      example: "Star Cineplex Backend is running!",
                    },
                    server: {
                      type: "string",
                      example: "Node.js + Express + TypeScript",
                    },
                    timestamp: {
                      type: "string",
                      format: "date-time",
                    },
                  },
                },
              },
            },
          },
        },
      },
    },

    // ----------------------------------
    // AUTHENTICATION
    // ----------------------------------

    "/api/auth/register": {
      post: {
        tags: ["Authentication"],
        summary: "Register a new user",
        operationId: "registerUser",

        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["fullName", "email", "phone", "password"],
                properties: {
                  fullName: {
                    type: "string",
                    minLength: 2,
                    maxLength: 100,
                    example: "John Doe",
                  },
                  email: {
                    type: "string",
                    format: "email",
                    example: "john@example.com",
                  },
                  phone: {
                    type: "string",
                    pattern: "^[6-9]\\d{9}$",
                    example: "9876543210",
                  },
                  password: {
                    type: "string",
                    minLength: 8,
                    maxLength: 72,
                    example: "Password123",
                  },
                },
              },
            },
          },
        },

        responses: {
          "201": {
            description: "Registration successful",
            content: {
              "application/json": {
                schema: successResponse,
              },
            },
          },
          "400": { description: "Invalid registration information" },
          "409": { description: "Email already exists" },
          "500": { description: "Registration failed" },
        },
      },
    },

    "/api/auth/login": {
      post: {
        tags: ["Authentication"],
        summary: "Login user",
        operationId: "loginUser",

        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["email", "password"],
                properties: {
                  email: {
                    type: "string",
                    format: "email",
                    example: "john@example.com",
                  },
                  password: {
                    type: "string",
                    example: "Password123",
                  },
                },
              },
            },
          },
        },

        responses: {
          "200": {
            description: "Login successful. Returns user information and JWT token.",
            content: {
              "application/json": {
                schema: successResponse,
              },
            },
          },
          "400": { description: "Email and password are required" },
          "401": { description: "Invalid email or password" },
        },
      },
    },

    "/api/auth/me": {
      get: {
        tags: ["Authentication"],
        summary: "Get authenticated user profile",
        operationId: "getProfile",

        security: [{ bearerAuth: [] }],

        responses: {
          "200": {
            description: "User profile retrieved",
            content: {
              "application/json": {
                schema: successResponse,
              },
            },
          },
          "401": { description: "Authentication required or token invalid" },
          "404": { description: "User account not found" },
          "500": { description: "Unable to retrieve profile" },
        },
      },
    },

    // ----------------------------------
    // MOVIES
    // ----------------------------------

    "/api/movies": {
      get: {
        tags: ["Movies"],
        summary: "Get all movies",
        operationId: "getMovies",

        responses: {
          "200": {
            description: "Movies retrieved successfully",
            content: {
              "application/json": {
                schema: successResponse,
              },
            },
          },
          "500": { description: "Unable to retrieve movies" },
        },
      },
    },

    "/api/movies/{movieId}": {
      get: {
        tags: ["Movies"],
        summary: "Get movie by ID",
        operationId: "getMovieById",

        parameters: [
          {
            name: "movieId",
            in: "path",
            required: true,
            description: "Movie database ID",
            schema: {
              type: "integer",
              minimum: 1,
            },
            example: 1,
          },
        ],

        responses: {
          "200": {
            description: "Movie retrieved successfully",
            content: {
              "application/json": {
                schema: successResponse,
              },
            },
          },
          "400": { description: "Invalid movie ID" },
          "404": { description: "Movie not found" },
          "500": { description: "Unable to retrieve movie" },
        },
      },
    },

    // ----------------------------------
    // THEATRES
    // ----------------------------------

    "/api/theatres": {
      get: {
        tags: ["Theatres"],
        summary: "Get all theatres",
        operationId: "getTheatres",

        responses: {
          "200": {
            description: "Theatres retrieved successfully",
            content: {
              "application/json": {
                schema: successResponse,
              },
            },
          },
          "500": { description: "Unable to retrieve theatres" },
        },
      },
    },

    // ----------------------------------
    // SHOWS
    // ----------------------------------

    "/api/shows/{movieId}": {
      get: {
        tags: ["Shows"],
        summary: "Get showtimes for a movie",
        operationId: "getShowsByMovie",

        parameters: [
          {
            name: "movieId",
            in: "path",
            required: true,
            description: "Movie database ID",
            schema: {
              type: "integer",
              minimum: 1,
            },
            example: 1,
          },
        ],

        responses: {
          "200": {
            description: "Showtimes retrieved successfully",
            content: {
              "application/json": {
                schema: successResponse,
              },
            },
          },
          "400": { description: "Invalid movie ID" },
          "500": { description: "Unable to retrieve shows" },
        },
      },
    },

    // ----------------------------------
    // SEATS
    // ----------------------------------

    "/api/seats/{showId}": {
      get: {
        tags: ["Seats"],
        summary: "Get seats for a particular show",
        operationId: "getSeatsByShow",

        parameters: [
          {
            name: "showId",
            in: "path",
            required: true,
            description: "Show database ID",
            schema: {
              type: "integer",
              minimum: 1,
            },
            example: 1,
          },
        ],

        responses: {
          "200": {
            description: "Seat availability retrieved",
            content: {
              "application/json": {
                schema: successResponse,
              },
            },
          },
          "400": { description: "Invalid show ID" },
          "404": { description: "Show not found" },
          "500": { description: "Unable to retrieve seats" },
        },
      },
    },

    // ----------------------------------
    // BOOKINGS
    // ----------------------------------

    "/api/bookings/my": {
      get: {
        tags: ["Bookings"],
        summary: "Get logged-in user's bookings",
        operationId: "getMyBookings",

        security: [{ bearerAuth: [] }],

        responses: {
          "200": {
            description: "User bookings retrieved",
            content: {
              "application/json": {
                schema: successResponse,
              },
            },
          },
          "401": { description: "Authentication required" },
          "500": { description: "Unable to retrieve bookings" },
        },
      },
    },

    "/api/bookings/phone/{phone}": {
      get: {
        tags: ["Bookings"],
        summary: "Get customer bookings by phone number",
        operationId: "getCustomerBookings",

        parameters: [
          {
            name: "phone",
            in: "path",
            required: true,
            description: "Customer phone number. The backend normalizes the number.",
            schema: {
              type: "string",
              example: "9876543210",
            },
          },
        ],

        responses: {
          "200": {
            description: "Customer bookings retrieved",
            content: {
              "application/json": {
                schema: successResponse,
              },
            },
          },
          "400": { description: "Invalid phone number" },
          "500": { description: "Unable to retrieve customer bookings" },
        },
      },
    },

    "/api/bookings/{bookingNumber}": {
      get: {
        tags: ["Bookings"],
        summary: "Get confirmed booking by booking number",
        operationId: "getBookingByNumber",

        parameters: [
          {
            name: "bookingNumber",
            in: "path",
            required: true,
            description: "Booking reference number",
            schema: {
              type: "string",
            },
            example: "SC123456",
          },
        ],

        responses: {
          "200": {
            description: "Booking retrieved",
            content: {
              "application/json": {
                schema: successResponse,
              },
            },
          },
          "404": { description: "Booking not found" },
          "500": { description: "Unable to retrieve booking" },
        },
      },
    },

    // ----------------------------------
    // PAYMENTS
    // ----------------------------------

    "/api/payments/order": {
      post: {
        tags: ["Payments"],
        summary: "Create Razorpay payment order",
        operationId: "createPaymentOrder",

        description: `
Creates a pending booking and Razorpay payment order.

Selected seats are temporarily reserved for 10 minutes.

Supports guest customers and logged-in users.

If the user is logged in, provide a JWT Bearer token.
        `,

        security: [
          {},
          { bearerAuth: [] },
        ],

        parameters: [
          {
            name: "Idempotency-Key",
            in: "header",
            required: false,
            description: "Optional unique key to prevent duplicate booking requests.",
            schema: {
              type: "string",
            },
          },
        ],

        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: [
                  "showId",
                  "customerName",
                  "phone",
                  "email",
                  "showSeatIds",
                ],
                properties: {
                  showId: {
                    type: "integer",
                    minimum: 1,
                    example: 1,
                  },
                  customerName: {
                    type: "string",
                    minLength: 2,
                    maxLength: 100,
                    example: "John Doe",
                  },
                  phone: {
  type: "string",
  description: "Customer phone number. Accepts 7–15 digits after normalization, optionally beginning with +.",
  pattern: "^\\+?\\d{7,15}$",
  example: "+919876543210",
},
                  email: {
                    type: "string",
                    format: "email",
                    example: "john@example.com",
                  },
                  showSeatIds: {
                    type: "array",
                    minItems: 1,
                    maxItems: 8,
                    uniqueItems: true,
                    items: {
                      type: "integer",
                      minimum: 1,
                    },
                    example: [1, 2],
                  },
                },
              },
            },
          },
        },

        responses: {
          "201": {
            description: "Razorpay order created and seats reserved",
            content: {
              "application/json": {
                schema: successResponse,
              },
            },
          },
          "400": { description: "Invalid booking information" },
          "409": { description: "Seats unavailable or duplicate booking request" },
          "500": { description: "Unable to create payment order" },
        },
      },
    },

    "/api/payments/verify": {
      post: {
        tags: ["Payments"],
        summary: "Verify Razorpay payment",
        operationId: "verifyPayment",

        description: `
Verifies the Razorpay payment signature.

The backend checks the payment with Razorpay, validates the amount and currency,
and confirms the booking and reserved seats after successful payment capture.

This endpoint supports guest and authenticated users.
        `,

        security: [
          {},
          { bearerAuth: [] },
        ],

        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: [
                  "razorpay_order_id",
                  "razorpay_payment_id",
                  "razorpay_signature",
                ],
                properties: {
                  razorpay_order_id: {
                    type: "string",
                    example: "order_example123",
                  },
                  razorpay_payment_id: {
                    type: "string",
                    example: "pay_example123",
                  },
                  razorpay_signature: {
                    type: "string",
                    example: "example_signature",
                  },
                },
              },
            },
          },
        },

        responses: {
          "200": {
            description: "Payment verified and booking confirmed",
            content: {
              "application/json": {
                schema: successResponse,
              },
            },
          },
          "400": { description: "Invalid payment details or signature" },
          "404": { description: "Booking not found" },
          "409": { description: "Booking expired or no longer pending" },
          "500": { description: "Payment verification failed" },
        },
      },
    },
  },

  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
        description: "Enter the JWT token returned by the login endpoint. Do not add the Bearer prefix.",
      },
    },

    schemas: {
      ErrorResponse: errorResponse,
      SuccessResponse: successResponse,
    },
  },
} as const;

export { openApiDocument };
