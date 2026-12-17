# CodeCanvas

A MERN agency website and private content-management workspace. Public pages, pricing, project links, social profiles, FAQs and contact details are stored in MongoDB and editable from `/admin`. Project enquiries are stored in the same database and can be triaged in the admin workspace.

## Requirements

- Node.js 20.19+

## Run locally

1. Install dependencies with `npm install`.
2. Start the app with `npm run dev`. On first run, the development API downloads and starts a local MongoDB instance; its data is stored in `.data/mongo` and survives restarts. The first MongoDB binary download can take a few minutes.
3. Open `http://localhost:5173` for the public website or `http://localhost:5173/admin` to create the first admin account.
4. Copy the one-time setup key printed in the API terminal into the admin setup form. Keep this key private.

The first admin account can only be created once. When no `ADMIN_SETUP_KEY` is configured, development generates a private key at server startup and prints it only in the API terminal. Admin sessions use an HTTP-only cookie and expire after eight hours. To use MongoDB Community Server or Atlas during development, set `MONGODB_URI` in `.env`; local MongoDB startup is used when it is blank.

## Production

Run `npm run build`, then start the Express server with `NODE_ENV=production npm start`. Express serves the built website and API from the same origin. Configure a production MongoDB URI, a long random `JWT_SECRET`, and `ADMIN_SETUP_KEY` in the hosting provider's environment settings; production does not use the development MongoDB instance or generated secrets. Use HTTPS in production. Set `TRUST_PROXY=1` only when the deployment is behind exactly one trusted reverse proxy.

## Admin workspace

The workspace provides editable sections for:

- Brand, homepage copy, logo URL and contact details
- Dedicated page copy, services, detailed service pages and capability tags
- Projects, case study descriptions, image URLs and live links
- Packages, starting prices and deliverables
- Process steps, target industries, quick facts and FAQs
- Free website audit page copy and consultation call-to-action
- Social links and incoming project enquiries

Changes are reflected on the public website immediately. The initial portfolio cards are explicitly labelled as illustrative concepts, not client engagements; replace them with real work before launch. The logo is a temporary generated mark and can be replaced by changing the logo image URL in **Brand & site**.

The public website includes dedicated pages for services and individual services, work and individual project stories, approach, industries, pricing, FAQs, contact and the free website audit. The audit checks one public page and standard site files for basic metadata, mobile viewport, accessible image labels, HTTPS, response time and page size. It is not a full Lighthouse run, security assessment, or guarantee of search performance.

## Stack

- React + Vite
- Express + Node.js
- MongoDB + Mongoose
- JWT, HTTP-only cookies, bcrypt password hashing, request rate limits and Zod input validation
