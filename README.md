# 🌐 CodeNet - Social Posting Platform Backend

---

## 🎯 Project Overview

**CodeNet** is a RESTful backend API server designed to support a social posting platform. It allows users to register (including social login), manage their profile (such as updating their bio), create and interact with posts, and perform authorized actions like deleting their own posts. Built with Node.js, Express, and MongoDB, it serves as the core backend for a social networking frontend.

This backend emphasizes:

- Robust user management with duplicate checks and login tracking.
- Flexible post management with support for likes, dislikes, and ownership checks.
- Secure API endpoints with basic authorization and validation.
- Simple, extensible design for integration with modern frontend frameworks like React.

---

## 🚀 Key Features

### User Management
- **User Registration**: New users can register with name, email, photo URL, and bio.
- **Social Login**: Supports social login with automatic user creation or login tracking.
- **Profile Management**: Users can update their bio via API.
- **Duplicate Prevention**: Checks for existing users on registration/social login.
- **Last Login Tracking**: Updates last login time for active users.

### Post Management
- **Create Posts**: Users can create posts with text content.
- **Read Posts**: Supports fetching all posts or posts by a specific user.
- **Update Posts**: Update likes and dislikes counts.
- **Delete Posts**: Users can delete their own posts only.
- **Ownership Validation**: Prevents unauthorized deletion.

### API Design
- RESTful design with clear endpoints.
- JSON request and response format.
- Proper HTTP status codes and error messages.

---

## 🛠 Technology Stack

| Technology           | Purpose                                |
|----------------------|--------------------------------------|
| Node.js              | Server runtime                        |
| Express.js           | Web framework                        |
| MongoDB              | NoSQL database                       |
| MongoDB Node.js Driver | Database communication              |
| dotenv               | Environment variable management       |
| CORS                 | Enable cross-origin requests          |

---

## 🔧 Environment Variables

Create a `.env` file in the root directory with these variables:

```env
PORT=3000
DB_USER=your_mongodb_username
DB_PASS=your_mongodb_password
