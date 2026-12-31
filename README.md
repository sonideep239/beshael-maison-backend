# Beshael Backend

API for the Beshael jewellery app. Users browse the jewellery collections. Admins manage them and create GST invoices.

**Built with:** Node.js, Express 5, MongoDB (Mongoose), JWT

## Setup

You need Node.js and MongoDB running on your computer.

1. Install the packages:

   ```bash
   npm install
   ```

2. Create a `.env` file in this folder:

   ```env
   PORT=4000
   MONGO_URL=mongodb://127.0.0.1:27017/beshael
   JWT_SECRET=put-a-long-random-value-here
   ```

   This makes a random value for `JWT_SECRET`:

   ```bash
   node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
   ```

3. Start the server:

   ```bash
   npm run dev
   ```

4. Open http://localhost:4000/health. It should say "Beshael API is working".

## Commands

| Command | Use |
|---|---|
| `npm run dev` | Starts the server and restarts it when the code changes |
| `npm run make-admin -- someone@example.com` | Turns an existing account into an admin |
| `npm run seed-master` | Adds the starter jewellery types and variables to a new database. Safe to run twice, but it brings back starter names you deleted or renamed |

## Auth routes

| Route | Send | Get back |
|---|---|---|
| `POST /api/auth/register` | name, email, mobile, password | user, accessToken, refreshToken |
| `POST /api/auth/login` | email, password | user, accessToken, refreshToken |
| `POST /api/auth/refresh` | refreshToken | accessToken |
| `POST /api/auth/logout` | refreshToken | message |
| `GET /api/auth/me` | access token | user |

- Send the access token in a header: `Authorization: Bearer <accessToken>`
- The access token lasts 15 minutes. The refresh token lasts 30 days.
- New accounts always have the role `user`.
- Temporary emails like yopmail cannot create an account. Run `npm update disposable-email-domains-js` now and then to get the newest list, or add a domain yourself in `utils/temporaryEmail.js`.
- After 5 wrong passwords, login for that email is blocked for up to 15 minutes.
- Errors look like `{ "message": "...", "errors": { "email": "..." } }`. `errors` is only there for form fields.

## Jewellery type and variable routes

**Admin only.** Every route needs the access token of an admin. Without a token the answer is 401, and for a normal user it is 403.

| Route | Send | Get back |
|---|---|---|
| `GET /api/jewellery-types` | - | jewelleryTypes |
| `POST /api/jewellery-types` | name | jewelleryType |
| `PUT /api/jewellery-types/:id` | name | jewelleryType |
| `DELETE /api/jewellery-types/:id` | - | message |
| `GET /api/variables` | - | variables |
| `POST /api/variables` | name, examples | variable |
| `PUT /api/variables/:id` | name, examples | variable |
| `DELETE /api/variables/:id` | - | message |

- `examples` is a list of text, like `["Ruby", "Emerald"]`.
- `PUT` replaces every field, so always send the examples too. Without them, the variable's examples are removed.
- Names are unique, and capital letters do not make a new name: "ring" and "Ring" are the same.
- All rules and errors are in `docs/jewellery-types-and-variables.md`.

## Configuration (billing settings) routes

**Admin only**, also `GET`. The shop has one set of settings, shared by all admins.

| Route | Send | Get back |
|---|---|---|
| `GET /api/billing-config` | - | billingConfig |
| `PUT /api/billing-config/labour` | mode, amounts | billingConfig |
| `PUT /api/billing-config/gst` | ratePercent, hsnCode | billingConfig |
| `PUT /api/billing-config/charges` | hallmarkPerPiece, roundOff | billingConfig |
| `PUT /api/billing-config/business` | name, gstin | billingConfig |
| `PUT /api/billing-config/bank` | accountHolder, accountNumber, ifsc, branch, accountType | billingConfig |

- Every answer has all five sections. Until an admin saves something, they are the defaults.
- `PUT` replaces the whole section, so always send every field of it. The other four sections do not change.
- Send numbers as numbers, not in quotes. The HSN code and the account number are text, like `"7113"`.
- Bank details are all or nothing. Send the four text fields empty to take them off the invoices. Only the branch is optional.
- All rules and errors are in `docs/configuration.md`.

## Folders

| Folder | What is inside |
|---|---|
| `models` | Database models: User, Session, JewelleryType, Variable, BillingConfig |
| `routes` | API routes |
| `middleware` | Sign-in check, admin check, login limit, error replies |
| `utils` | Tokens, form checks, temporary email check |
| `scripts` | make-admin, seed-master |

## Modules

- [x] Setup
- [x] Auth and Users (without Forgot Password)
- [x] Jewellery Types and Variables
- [ ] Collections
- [ ] Photo Upload
- [x] Billing Settings
- [ ] Gold Rates
- [ ] Invoices
