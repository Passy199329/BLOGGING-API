// Blogging API

A Blogging API built with //Node.js//, //Express, and //MongoDB  
Allows users to sign up, log in, create blogs, edit, delete, and view published blogs. Supports JWT authentication, reading time calculation, read count, pagination, filtering, searching, and ordering.

---

//Features

- User signup and login
- JWT authentication (expires after 1 hour)
- Create, edit, delete blogs (draft and published states)
- Public access to published blogs
- Pagination (default 20 per page)
- Filter by state (draft or published)
- Search by author, title, and tags
- Order by read_count, reading_time, timestamp
- Read count increments when blog is viewed
- Reading time automatically calculated
- MVC structure
- Tests for all endpoints

---

##Tech Stack

 Node.js
 Express.js
 MongoDB / Mongoose
 JWT (JSON Web Tokens)
 bcryptjs (password hashing)
 Jest / Supertest (for testing)


