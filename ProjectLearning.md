# Why are we separating app.js and server.js?

=> app.js configures the Express app
server.js listens for incoming requests
=> Allows us to keep the code organized and maintainable || This separation is interview-level architecture thinking.

# Why shouldn’t we put all logic inside one file?

     => Putting all logic inside one file can make the code difficult to read, understand, and maintain.
     => This separation is also useful for testing, as we can test the app.js file without starting the server.

# Why do we avoid starting with Socket.io immediately?

=> Socket.io is a real-time communication library that we want to use only when we need it.

# Why do we use helmet?

=> Helmet is a middleware that helps us secure our Express app by setting various HTTP headers.

# Why not store passwords directly?

=> Storing passwords directly in the database is a security risk.
If the database is hacked, all user passwords become visible.
Instead we hash passwords using bcrypt.
Even developers cannot recover the original password.
That’s why login works using:
bcrypt.compare(password, hash)

# What problem does dotenv solve?

It allows us to store secret configuration outside the code.
=> Dotenv is a module that loads environment variables from a .env file into process.env.

# Why do we exit the process if DB connection fails?

=> If the database is not connected:
the app cannot function
queries will fail
users will get errors
So instead of running a broken server, we crash early and restart.

Production systems use process managers (PM2 / Docker / Kubernetes) to restart the server automatically.

# Why do we use morgan?

=> Morgan is a middleware that logs HTTP requests to the console.

# Why do we use cors?

=> CORS is a middleware that allows us to make requests from a different domain.

# Why do we use body-parser?

=> Body-parser is a middleware that parses incoming request bodies.

# Why do we use express-validator?

=> Express-validator is a middleware that validates incoming request data.

# Why do we use multer?

=> Multer is a middleware that handles multipart/form-data, which is used for uploading files.

# Why do we use socket.io?

=> Socket.io is a real-time communication library that we want to use only when we need it.

# Why do we use select: false?

=> Select: false is used to prevent the password field from being returned in database queries by default.
It prevents password from being returned accidentally in queries.

User.findOne({ email }).select("+password")
This reduces security risks and developer mistakes.

# Why do we use jwt?

=> JWT is a standard for securely transmitting information between parties as a JSON object.

# Why is JWT called stateless?

=> Because the server does not store session data.
All user information is inside the token.
Every request sends the token: Authorization: Bearer TOKEN
Server simply verifies it.

# What happens if a user logs out?

=> When a user logs out, we simply remove the token from the client-side storage (e.g., localStorage).
Future requests will not include the token, and the server will reject them.
Better systems use:

## short access token (15 min)

## refresh token rotation

    We will implement this later.

# What happens if JWT secret leaks?

=> If the secret is leaked, attackers can create valid tokens.
This means they can impersonate users and perform actions on their behalf.
To mitigate this risk, we use a strong, unique secret.
Solution:

    ## rotate secret
    ## invalidate refresh tokens
    ## force re-login

# Why is hashing one-way?

=> Hashing is one-way, meaning we cannot reverse-engineer the original password from the hash.
Login works by comparing hashes, not decrypting.

# "Why shouldn’t you rely only on JWT payload for user data?"

Because the JWT payload can become stale and does not reflect the latest database state. Fetching the user from the database ensures the application uses the most up-to-date and trusted data.4

# : Why introduce a service layer in backend architecture?

=> It separates business logic from HTTP logic, improves reusability, testability, and keeps controllers thin and maintainable in large codebases

# controllers

Controllers should only contain:

req
res
status codes

# Where should business logic live in a Node.js backend?

=> Business logic should be placed in a service layer so controllers remain thin and responsible only for request and response handling.

# Q1: Why validate input in backend if frontend already validates?

Answer: Because frontend validation can be bypassed.

# Q2: What problem does centralized error handling solve?

Answer: It removes repetitive try/catch logic and ensures consistent API responses.

# Q3: Why rate limit login endpoints?

Answer: To prevent brute-force password attacks.

# Design 1 (Bad for scale)

Store followers inside user document.
followers: [userId1, userId2]
following: [userId3]
Problem:

Document grows huge
MongoDB 16MB limit
Bad performance

# Design 2 (Better but limited)

Store only one side.
following: [userId]
Still problematic for large users.

# Design 3 (Best — Used in Real Systems)

Create a Follow collection.

## Follow

followerId
followingId
createdAt

Example record:
{
"followerId": "UserA",
"followingId": "UserB"
}
Advantages:

- unlimited followers
- fast queries
- scalable
  This is the industry standard.

# Index { unique: true }

Prevents duplicate follow relationships.

# Q1: Why not store followers inside user document?

Answer: Because documents can grow too large and cause performance problems.

# Q2: What database pattern is this?

Answer: Adjacency list pattern for graph relationships.

# Q3: Why add compound index?

Answer: To prevent duplicate follow relationships and speed queries.

# Implemented follow feature

Designed a scalable social graph system using a dedicated Follow collection with compound indexing to support high-volume follower relationships similar to Instagram/Twitter architecture.
That immediately signals system design awareness.

# Q: How would you design a follower system for a social media platform?

Good answer: I would create a separate Follow collection storing follower and following relationships with a compound index to prevent duplicates and support scalable querying.

That answer alone shows system design maturity.

# Q: Why do we use pagination in APIs?

Good answer:

Pagination prevents returning huge datasets in one request, improving performance, reducing memory usage, and enabling scalable data retrieval.

# "How would you design a follow system for millions of users?"

Separate Follow collection
Indexes on followerId and followingId
Store follower counts on User
Update counts with transactions or background jobs

# "Why do we validate requests on the backend even if frontend already validates?"

Frontend validation improves UX, but backend validation is required because clients can bypass frontend checks or send malformed requests directly to the API.

# Why create a Like collection instead of storing likes in the post?

Expected answer:

Because a post can have millions of likes. Storing them in the post document would make the document extremely large and slow to update.

# Why use a unique index on (user, post)?

Expected answer:

To prevent duplicate likes from the same user.
If a post goes viral:

10M likes

The document becomes huge.

Problems:

1️⃣ MongoDB documents have a 16MB limit
2️⃣ Every like requires rewriting the entire array
3️⃣ Hard to paginate users who liked
4️⃣ Lock contention on popular posts

This design breaks at scale.

# Q: Why do we store commentsCount instead of counting every time?

Counting comments on every request is expensive for large datasets, so we maintain a denormalized count field and update it on write operations.

### Pagination should always happen on the FINAL DATA you return

# Q: How do you avoid N+1 query problem in MongoDB?

By using aggregation pipelines with $lookup to fetch related data in a single query instead of multiple queries.

# What is aggregation in MongoDB?

Aggregation is a framework that allows processing and transforming data through a pipeline of stages like filtering, sorting, and joining collections.

# Aggregation Pipeline Stages : -

Aggregation = database ke andar hi data ko process + combine + filter + transform karna
MongoDB = sirf data store nahi karta
MongoDB = data ko process bhi kar sakta hai

$match = filter (like find) 👉 Sirf wahi posts lao jo following users ki hain
$lookup = dusri collection se data attach karna

Key Meaning
from - kis collection se data lena
localField - current collection ka field
foreignField - dusri collection ka match field
as - result kis naam se aayega

match karo → aur user data attach karo
$unwind = array ko tod ke single object bana deta hai

$lookup: 
    from: "comments",
    let: { postId: "$\_id" },
👉 Current post ka ID lekar comments me match karega
let = variable pass karna
postId = current post ka \_id

<!--
{
  $match: {
    $expr: {
      $eq: ["$post", "$$postId"]
    }
  }
} -->

👉 jahan comment.post === postId

<!-- 1️⃣ $match → sirf relevant posts
2️⃣ $sort → newest first
3️⃣ $limit → 20 posts
4️⃣ $lookup (users) → user info attach
5️⃣ $unwind → user object bana
6️⃣ $lookup (comments) → latest comments attach -->
