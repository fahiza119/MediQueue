# MediQueue Development Progress

## Project reference

The PRD describes one hospital with multiple doctors and four roles: patient, receptionist, doctor, and admin. The main workflows are doctor-specific token booking and queues, wait-time estimates, and role-based dashboards. Payments, medical records, pharmacy/lab management, video consultations, and multi-hospital support are excluded.

## Completed

- Read the uploaded PRD and confirmed the project workspace initially contained no application source code.
- Created `backend`, initialized the Node.js project (`type: commonjs`), and installed Express, Mongoose, dotenv, bcrypt, jsonwebtoken, and nodemon.
- Approved and rebuilt the bcrypt 6.0.0 install script; added an ignored `.env` file and `.gitignore` entries for `.env` and `node_modules/`.
- Connected Express to MongoDB Atlas through `config/db.js`; confirmed the connection and `GET /` response.
- Added JSON parsing, `dev` and `start` scripts, and `models`, `routes`, `controllers`, `middleware`, and `config` folders.
- Created the PRD-based `models/User.js` schema.
- Implemented patient registration with password hashing and duplicate-email handling. Postman returned 201 for registration and 409 for a duplicate email.
- Implemented login with bcrypt comparison and JWT creation. Postman returned 200 and a token.
- Added `JWT_SECRET` and configurable `JWT_EXPIRES_IN` to the ignored `.env` file. Secret values are not recorded here.
- Created `middleware/authMiddleware.js` to verify bearer tokens.
- Created `middleware/authorizeRoles.js` to restrict route access by authenticated role.
- Created the PRD-based `models/Doctor.js` schema, including `isActive` to support the required activate/deactivate behavior.
- Created the PRD-based `models/Token.js` schema with user/doctor references, queue states, priority, audit history, and a unique doctor/date/token index.

## Current stage

Authentication and doctor management are implemented and checked: registration returned 201, duplicate email returned 409, login returned 200 with a JWT, `GET /api/auth/me` returned the authenticated user without a password, and the same route without a token returned 401. Doctor creation returned 201, profile update returned 200, availability update returned 200, deactivation cleared availability and break status, and the public list hid inactive doctors. Reactivating and restoring availability brought the doctor back in `GET /api/doctors` with the linked account name and updated profile fields.

Current module: Backend API implementation and verification. Online registration/booking, patient history, doctor queues, call/complete/skip/requeue, queue estimates, patient listing, walk-in registration/tracking, priority, cancellation, admin analytics, and admin user listing have been tested in Postman. Atlas shows `users.email_1` as unique and sparse. Privacy and access checks passed: patient records omit passwords and walk-in tracking omits patient contact details; unauthenticated admin analytics returned 401, patient access returned 403, and a patient could not cancel another patient's token (403). Priority and cancellation validation checks passed (missing urgent reason 400, invalid priority 400, completed-token cancellation 409). Admin analytics returned correct overall and doctor-wise counts; average waiting time was `null` before any call today and 1 minute after `NEURO002` was called. Its test consultation was completed. Unsupported priority returned the expected 400. `GET /api/admin/users` returned all user roles without password fields. Created the React frontend scaffold with Vite and selected ESLint; next install frontend dependencies and confirm the Vite development server starts. Node.js v24.22.0 is installed and meets current Vite requirements. Some less common malformed-input cases can be revisited during the broader API validation pass.

## Deferred

- Review the two moderate npm audit findings reported after installing nodemon. The learner chose to defer this; do not run forced dependency updates without reviewing the report.

## Important decisions

- Follow the PRD's single-hospital MERN scope and REST API plan.
- Self-registration creates patient accounts only; administrators create staff accounts.
- Initial admin bootstrap decision: use the learner's existing method—register a normal account, then manually change that user's MongoDB `role` to `admin`. No separate seed script or `ADMIN_*` variables are needed. Log in again afterward so the new JWT contains the updated role.
- Teach one manageable step at a time, explain code before implementation, and inspect saved workspace files directly instead of asking the learner to paste code already provided.

## Remaining PRD milestones

- [x] Authentication and role-based authorization
- [x] Doctor management
- [ ] Patient management and dashboards (staff patient-list API exists; frontend pending)
- [x] Online and walk-in token booking APIs
- [x] Queue management, prioritization, and wait-time calculation APIs
- [ ] Patient tracking and notifications (walk-in tracking API exists; frontend polling pending)
- [ ] Admin/receptionist/doctor dashboards and analytics (analytics API exists; frontend pending)
- [ ] Validation, API testing, and bug fixing
- [ ] Deployment and documentation
