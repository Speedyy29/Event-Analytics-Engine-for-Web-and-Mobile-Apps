const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Website Analytics API',
      version: '1.0.0',
      description: 'A scalable backend API for collecting and analyzing website analytics events',
    },
    servers: [
      {
        url: 'http://localhost:3000/api',
        description: 'Development server',
      },
      {
        url: 'https://your-deployment-url.com/api',
        description: 'Production server',
      },
    ],
    components: {
      securitySchemes: {
        apiKey: {
          type: 'apiKey',
          name: 'x-api-key',
          in: 'header',
          description: 'API key for authentication',
        },
      },
      schemas: {
        // API Key Management Schemas
        ApplicationRegistration: {
          type: 'object',
          properties: {
            name: {
              type: 'string',
              description: 'Name of the application/website',
            },
            url: {
              type: 'string',
              description: 'URL of the application/website',
            },
            description: {
              type: 'string',
              description: 'Description of the application/website',
            },
            userEmail: {
              type: 'string',
              description: 'Email of the user registering the application',
            },
            userName: {
              type: 'string',
              description: 'Name of the user registering the application',
            },
          },
          required: ['name'],
        },
        RegistrationResponse: {
          type: 'object',
          properties: {
            message: {
              type: 'string',
            },
            application: {
              type: 'object',
              properties: {
                id: { type: 'integer' },
                name: { type: 'string' },
                url: { type: 'string' },
                description: { type: 'string' },
              },
            },
            apiKey: {
              type: 'string',
              description: 'Generated API key for the application',
            },
          },
        },
        RevokeApiKeyRequest: {
          type: 'object',
          properties: {
            apiKeyId: {
              type: 'integer',
              description: 'ID of the API key to revoke',
            },
          },
          required: ['apiKeyId'],
        },
        RevokeApiKeyResponse: {
          type: 'object',
          properties: {
            message: { type: 'string' },
            apiKey: {
              type: 'object',
              properties: {
                id: { type: 'integer' },
                name: { type: 'string' },
                isActive: { type: 'boolean' },
                revokedAt: { type: 'string', format: 'date-time' },
              },
            },
          },
        },
        
        // Event Collection Schemas
        EventData: {
          type: 'object',
          properties: {
            event: {
              type: 'string',
              description: 'Type of event (e.g., click, visit)',
            },
            url: {
              type: 'string',
              description: 'URL where the event occurred',
            },
            referrer: {
              type: 'string',
              description: 'Referrer URL',
            },
            ipAddress: {
              type: 'string',
              description: 'IP address of the user',
            },
            timestamp: {
              type: 'string',
              format: 'date-time',
              description: 'Timestamp of the event',
            },
            metadata: {
              type: 'object',
              description: 'Additional metadata about the event',
              properties: {
                browser: { type: 'string' },
                os: { type: 'string' },
                screenSize: { type: 'string' },
              },
            },
          },
          required: ['event'],
        },
        EventCollectionResponse: {
          type: 'object',
          properties: {
            message: { type: 'string' },
            eventId: { type: 'integer' },
          },
        },
        
        // Analytics Schemas
        EventSummaryRequest: {
          type: 'object',
          properties: {
            event: {
              type: 'string',
              description: 'Filter by event type',
            },
            startDate: {
              type: 'string',
              format: 'date',
              description: 'Start date for filtering (YYYY-MM-DD)',
            },
            endDate: {
              type: 'string',
              format: 'date',
              description: 'End date for filtering (YYYY-MM-DD)',
            },
            appId: {
              type: 'integer',
              description: 'Application ID to filter by',
            },
          },
        },
        EventSummaryResponse: {
          type: 'object',
          properties: {
            event: { type: 'string' },
            count: { type: 'integer' },
            uniqueUsers: { type: 'integer' },
            deviceData: {
              type: 'object',
              properties: {
                mobile: { type: 'integer' },
                desktop: { type: 'integer' },
                tablet: { type: 'integer' },
              },
            },
          },
        },
        UserStatsRequest: {
          type: 'object',
          properties: {
            userId: {
              type: 'string',
              description: 'ID of the user to get stats for',
            },
          },
          required: ['userId'],
        },
        UserStatsResponse: {
          type: 'object',
          properties: {
            userId: { type: 'string' },
            totalEvents: { type: 'integer' },
            lastEvent: { type: 'string', format: 'date-time' },
            deviceDetails: {
              type: 'object',
              properties: {
                browser: { type: 'string' },
                os: { type: 'string' },
              },
            },
            ipAddress: { type: 'string' },
          },
        },
      },
    },
  },
  apis: ['./src/routes/*.js'], // Paths to files containing OpenAPI definitions
};

const specs = swaggerJsdoc(options);
module.exports = specs;