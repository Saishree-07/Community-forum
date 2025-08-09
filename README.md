# Reddit Clone

A full-stack Reddit clone built with the MERN stack (MongoDB, Express.js, React.js, Node.js).

## Features

- User authentication (register, login, logout)
- Create, read, update, and delete posts
- Comment on posts
- Upvote/downvote posts and comments
- User profiles with karma points
- Subreddit-based organization
- Tag system for posts
- Responsive design with Material UI

## Tech Stack

### Frontend
- React.js
- Redux Toolkit for state management
- Material UI for styling
- React Router for navigation
- Axios for API requests

### Backend
- Node.js
- Express.js
- MongoDB with Mongoose
- JWT for authentication
- bcrypt for password hashing

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- MongoDB
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/reddit-clone.git
cd reddit-clone
```

2. Install backend dependencies:
```bash
npm install
```

3. Install frontend dependencies:
```bash
cd client
npm install
```

4. Create a `.env` file in the root directory with the following variables:
```
NODE_ENV=development
PORT=5000
MONGODB_URI=your_mongodb_uri
JWT_SECRET=your_jwt_secret
```

5. Start the development servers:

In the root directory:
```bash
npm run dev
```

This will start both the backend server and the frontend development server.

## API Endpoints

### Authentication
- POST /api/auth/register - Register a new user
- POST /api/auth/login - Login user
- GET /api/auth/me - Get current user

### Posts
- GET /api/posts - Get all posts
- GET /api/posts/:id - Get a single post
- POST /api/posts - Create a new post
- PUT /api/posts/:id - Update a post
- DELETE /api/posts/:id - Delete a post
- POST /api/posts/:id/upvote - Upvote a post
- POST /api/posts/:id/downvote - Downvote a post

### Comments
- GET /api/posts/:id/comments - Get comments for a post
- POST /api/posts/:id/comments - Create a comment
- PUT /api/comments/:id - Update a comment
- DELETE /api/comments/:id - Delete a comment
- POST /api/comments/:id/upvote - Upvote a comment
- POST /api/comments/:id/downvote - Downvote a comment

### Users
- GET /api/users/profile/:username - Get user profile
- PUT /api/users/profile - Update user profile
- GET /api/users/posts - Get user's posts
- GET /api/users/comments - Get user's comments
- GET /api/users/karma - Get user's karma

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- Reddit for inspiration
- Material UI for the component library
- MongoDB for the database
- Express.js for the backend framework
- React.js for the frontend framework
