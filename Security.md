# Input Validation

Input validation protects against:

malformed data
injection attacks
application crashes

# Q1: Why validate input in backend if frontend already validates?

Answer: Because frontend validation can be bypassed.

# Q2: What problem does centralized error handling solve?

Answer: It removes repetitive try/catch logic and ensures consistent API responses.

# Q3: Why use zod for input validation?

Answer: Zod is a schema validation library that provides a simple and declarative way to validate input data.

# Q3: Why rate limit login endpoints?

Add: To prevent brute-force password attacks.

# backend architecture

Routes
↓
Validation Middleware
↓
Rate Limiter
↓
Controller
↓
Service
↓
Database
↓
Error Middleware

# Rate limit login endpoints

Client Request
↓
Rate Limiter
↓
Validation
↓
Controller
↓
Auth Service
↓
Database
↓
JWT Issued
