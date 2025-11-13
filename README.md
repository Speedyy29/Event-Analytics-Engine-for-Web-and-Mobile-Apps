# Website Analytics API

## Description
A scalable backend API for a Website Analytics app that can be integrated with any website or mobile app. The system collects detailed analytics events such as clicks, website visits, referrer data, and device metrics. The API handles high traffic, provides efficient aggregation endpoints, and is containerized for deployment.

## Features
- **API Key Management**: Register websites/apps and generate API keys for authentication
- **Event Data Collection**: Collect analytics events with detailed metadata
- **Analytics & Reporting**: Time-based, event-based, and user-based data aggregation
- **Rate Limiting**: Protection against abusive requests
- **Caching**: Redis caching for improved performance
- **Containerization**: Docker support for easy deployment
- **API Documentation**: Swagger UI for interactive API documentation
- **Comprehensive Testing**: Unit and integration tests for all endpoints

## Folder Structure
```
src/
  app.js              # Main application file
  server.js           # Server entry point
  routes/             # API route definitions
    authRoutes.js     # API key management endpoints
    analyticsRoutes.js # Analytics data collection and reporting
  middlewares/        # Custom middleware functions
    apiKeyAuth.js     # API key authentication
    rateLimiter.js    # Rate limiting middleware
  db/                 # Database configuration and queries
    knex.js          # Database connection
    queries.js       # Database query functions
    migrations/      # Database migration files
  utils/              # Utility functions
    helpers.js       # Helper functions
    cache.js         # Redis caching utilities
  config/             # Configuration files
    swagger.js       # Swagger/OpenAPI configuration
tests/                # Test files
Dockerfile           # Docker configuration
docker-compose.yml   # Multi-container Docker configuration
.env.example         # Environment variables template
```

## API Endpoints

### API Key Management
- `POST /api/auth/register` - Registers a new website/app and generates an API key
- `GET /api/auth/api-key` - Retrieves the API key for a registered app
- `POST /api/auth/revoke` - Revokes an API key to prevent further use

### Event Data Collection
- `POST /api/analytics/collect` - Submits analytics events from a website or mobile app

### Analytics & Reporting
- `GET /api/analytics/event-summary` - Retrieves analytics summary for a specific event type
- `GET /api/analytics/user-stats` - Returns stats based on unique users

## Technical Requirements
- Node.js 18+
- PostgreSQL 15+
- Redis 7+
- Docker (optional, for containerization)

## Setup Instructions

### Prerequisites
1. Install Node.js (v18 or higher)
2. Install PostgreSQL
3. Install Redis
4. Install Docker (optional, for containerized deployment)

### Environment Variables
Copy the `.env.example` file to `.env` and update the values:
```bash
cp .env.example .env
```

### Installation
1. Install dependencies:
```bash
npm install
```

2. Set up the database:
```bash
# Create the database
createdb analytics_db

# Run migrations
npx knex migrate:latest --knexfile src/db/knex.js
```

3. Start the development server:
```bash
npm run dev
```

### Docker Deployment
1. Build and start all services:
```bash
docker-compose up --build
```

2. Run migrations:
```bash
docker-compose exec app npx knex migrate:latest --knexfile src/db/knex.js
```

### Render Deployment
1. Create a new Web Service on Render
2. Connect your GitHub repository
3. Set the following environment variables:
   - `NODE_ENV=production`
   - `DB_HOST=` (your PostgreSQL host)
   - `DB_PORT=5432`
   - `DB_USER=` (your PostgreSQL user)
   - `DB_PASSWORD=` (your PostgreSQL password)
   - `DB_NAME=` (your PostgreSQL database name)
   - `REDIS_HOST=` (your Redis host, if using Redis)
   - `REDIS_PORT=6379`
   - `REDIS_PASSWORD=` (your Redis password, if any)
4. Set the build command: `npm install`
5. Set the start command: `npm start`
6. Add a PostgreSQL database as an add-on or use an external PostgreSQL service
7. Optionally add a Redis add-on if you want caching

### Testing
Run the test suite:
```bash
npm test
```

### API Documentation
Once the server is running, access the Swagger UI documentation at:
```
http://localhost:3000/api-docs
```

## Database Schema
The application uses PostgreSQL with the following tables:
- `users` - User information (for Google Auth integration)
- `applications` - Registered websites/apps
- `api_keys` - API keys for authentication
- `events` - Collected analytics events

## Rate Limiting
The API implements rate limiting to prevent abuse:
- Event collection: 1000 requests/minute per IP
- API key management: 100 requests/5 minutes per IP
- Analytics endpoints: 500 requests/minute per IP

## Caching
Redis is used to cache analytics responses for 60 seconds to improve performance.

## Deployment
The application can be deployed to any cloud platform that supports Node.js:
1. Render
2. Heroku
3. AWS Elastic Beanstalk
4. Google Cloud Run
5. Azure App Service

### Deployment URL
[Your deployment URL will go here once deployed]

## Future Enhancements
- Implement Google Auth for app/website onboarding
- Add more detailed analytics and reporting features
- Implement data retention policies
- Add webhook support for real-time event notifications
- Enhance security with additional authentication methods

## Contributing
1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a pull request

## License
[Your license information here]