# Calm Hustle Co. Frontend

E-commerce web app built with React, Vite and Material UI. It talks to the Laravel API in the backend repository.

## Group

- Group name: Calm Hustle Co.
- Members:
  -Omictin Anthony
  -Narbay Rodjie
  -Dizon Johnex
  -Llave Joey
  -Mundo John Lorence
  -Condes Neil Cedric
  -Zabala Clark Ken
  -Gumba Cashzandra
  -Montecalvo Charm
  -Reveche Marlon Jr.
  
 

## Related repository

- Backend: https://github.com/kokekoks/calm-hustle-backend

## Features

- Guest browsing of products, brands and reviews
- Register, login and logout with Sanctum bearer tokens
- Protected routes for customers and admin-only routes for the dashboard
- Search by name and filter by brand
- Product gallery, sizes, ratings and reviews
- Cart, checkout and order history with cancel
- Wishlist and profile (name and password)
- Admin dashboard with charts, product and brand management, and order status updates

## Requirements

- Node.js 20 or newer
- The backend running at http://127.0.0.1:8000

## Run locally

```
npm install
npm run dev
```

Open the address shown in the terminal, usually http://localhost:5173.

## Build and lint

```
npm run lint
npm run build
```

## Test accounts

- Admin: admin@example.com / ChangeMe123!
- Customer: register a new account on the Register page

## Folder structure

- src/api: Axios instance and API helpers
- src/components: reusable UI components
- src/context: auth, cart and wishlist state
- src/pages: route pages
