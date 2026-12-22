/**
 * OpenAPI 3.0 Specification for Fragpedia 2 Backend
 * Generated from route definitions
 */

const packageJson = require('../../package.json');

const openapiSpec = {
  openapi: '3.0.3',
  info: {
    title: 'Fragpedia 2 Backend API',
    version: packageJson.version || '1.0.0',
    description: 'Fragrance encyclopedia, research platform, and personal fragrance archive API',
    contact: {
      name: 'Fragpedia Team',
      url: 'https://github.com/your-org/fragpedia',
    },
    license: {
      name: 'MIT',
      url: 'https://opensource.org/licenses/MIT',
    },
  },
  servers: [
    {
      url: 'http://localhost:3001/api',
      description: 'Development server',
    },
    {
      url: 'https://api.fragpedia.example.com/api',
      description: 'Production server',
    },
  ],
  tags: [
    { name: 'Authentication', description: 'User authentication and authorization' },
    { name: 'Fragrances', description: 'Fragrance search, research, and details' },
    { name: 'Collection', description: 'Personal fragrance collection management' },
    { name: 'Journal', description: 'Four-stage personal fragrance journal' },
    { name: 'Comparison', description: 'Side-by-side fragrance comparison' },
    { name: 'Retailers', description: 'Indian retailer price tracking' },
    { name: 'Export', description: 'CSV/JSON data export' },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
    schemas: {
      // Auth schemas
      RegisterRequest: {
        type: 'object',
        required: ['email', 'password', 'name'],
        properties: {
          email: { type: 'string', format: 'email', example: 'user@example.com' },
          password: { type: 'string', format: 'password', minLength: 8, example: 'securePass123' },
          name: { type: 'string', minLength: 1, maxLength: 100, example: 'John Doe' },
        },
      },
      LoginRequest: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email: { type: 'string', format: 'email' },
          password: { type: 'string', format: 'password' },
        },
      },
      AuthResponse: {
        type: 'object',
        properties: {
          user: { $ref: '#/components/schemas/User' },
          accessToken: { type: 'string' },
          refreshToken: { type: 'string' },
        },
      },
      User: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          email: { type: 'string', format: 'email' },
          name: { type: 'string' },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
      ChangePasswordRequest: {
        type: 'object',
        required: ['currentPassword', 'newPassword'],
        properties: {
          currentPassword: { type: 'string', format: 'password' },
          newPassword: { type: 'string', format: 'password', minLength: 8 },
        },
      },

      // Fragrance schemas
      Fragrance: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          name: { type: 'string' },
          brand: { type: 'string' },
          year: { type: 'integer', nullable: true },
          gender: { type: 'string', enum: ['men', 'women', 'unisex'] },
          concentration: { type: 'string', enum: ['parfum', 'eau de parfum', 'eau de toilette', 'eau de cologne', 'eau fraiche'] },
          notes: {
            type: 'object',
            properties: {
              top: { type: 'array', items: { type: 'string' } },
              heart: { type: 'array', items: { type: 'string' } },
              base: { type: 'array', items: { type: 'string' } },
            },
          },
          accords: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                name: { type: 'string' },
                intensity: { type: 'string' },
              },
            },
          },
          longevity: { type: 'number', minimum: 0, maximum: 10, nullable: true },
          sillage: { type: 'number', minimum: 0, maximum: 10, nullable: true },
          projection: { type: 'number', minimum: 0, maximum: 10, nullable: true },
          perfumer: { type: 'string', nullable: true },
          description: { type: 'string', nullable: true },
          imageUrl: { type: 'string', format: 'uri', nullable: true },
          sourceUrl: { type: 'string', format: 'uri', nullable: true },
          sourceType: { type: 'string', enum: ['fragrantica', 'manual', 'user'] },
          verified: { type: 'boolean' },
          verificationConfidence: { type: 'number', minimum: 0, maximum: 1 },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
      FragranceSearchResult: {
        type: 'object',
        properties: {
          fragrance: { $ref: '#/components/schemas/Fragrance' },
          relevance: { type: 'number', minimum: 0, maximum: 1 },
          matchType: { type: 'string', enum: ['exact', 'fuzzy', 'partial'] },
        },
      },
      FragranceSearchResponse: {
        type: 'object',
        properties: {
          results: { type: 'array', items: { $ref: '#/components/schemas/FragranceSearchResult' } },
          total: { type: 'integer' },
          query: { type: 'string' },
          took: { type: 'integer' },
        },
      },
      FragranceCreateRequest: {
        type: 'object',
        required: ['name', 'brand'],
        properties: {
          name: { type: 'string' },
          brand: { type: 'string' },
          year: { type: 'integer' },
          gender: { type: 'string', enum: ['men', 'women', 'unisex'] },
          concentration: { type: 'string', enum: ['parfum', 'eau de parfum', 'eau de toilette', 'eau de cologne', 'eau fraiche'] },
          notes: {
            type: 'object',
            properties: {
              top: { type: 'array', items: { type: 'string' } },
              heart: { type: 'array', items: { type: 'string' } },
              base: { type: 'array', items: { type: 'string' } },
            },
          },
          accords: { type: 'array', items: { type: 'object' } },
          longevity: { type: 'number' },
          sillage: { type: 'number' },
          projection: { type: 'number' },
          perfumer: { type: 'string' },
          description: { type: 'string' },
          imageUrl: { type: 'string', format: 'uri' },
          sourceUrl: { type: 'string', format: 'uri' },
        },
      },
      FragranticaResearchRequest: {
        type: 'object',
        required: ['query'],
        properties: {
          query: { type: 'string', example: 'Nishane Hacivat' },
          saveToDatabase: { type: 'boolean', default: true },
        },
      },

      // Collection schemas
      CollectionItem: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          userId: { type: 'string', format: 'uuid' },
          fragranceId: { type: 'string', format: 'uuid' },
          status: { type: 'string', enum: ['wishlist', 'owned', 'tested', 'sampled'] },
          rating: { type: 'integer', minimum: 1, maximum: 5, nullable: true },
          notes: { type: 'string', nullable: true },
          purchaseDate: { type: 'string', format: 'date', nullable: true },
          purchasePrice: { type: 'number', nullable: true },
          purchaseRetailer: { type: 'string', nullable: true },
          bottleSize: { type: 'string', nullable: true },
          concentration: { type: 'string', nullable: true },
          batchCode: { type: 'string', nullable: true },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
          fragrance: { $ref: '#/components/schemas/Fragrance' },
        },
      },
      CollectionCreateRequest: {
        type: 'object',
        required: ['fragranceId', 'status'],
        properties: {
          fragranceId: { type: 'string', format: 'uuid' },
          status: { type: 'string', enum: ['wishlist', 'owned', 'tested', 'sampled'] },
          rating: { type: 'integer', minimum: 1, maximum: 5 },
          notes: { type: 'string' },
          purchaseDate: { type: 'string', format: 'date' },
          purchasePrice: { type: 'number' },
          purchaseRetailer: { type: 'string' },
          bottleSize: { type: 'string' },
          concentration: { type: 'string' },
          batchCode: { type: 'string' },
        },
      },
      CollectionUpdateRequest: {
        type: 'object',
        properties: {
          status: { type: 'string', enum: ['wishlist', 'owned', 'tested', 'sampled'] },
          rating: { type: 'integer', minimum: 1, maximum: 5 },
          notes: { type: 'string' },
          purchaseDate: { type: 'string', format: 'date' },
          purchasePrice: { type: 'number' },
          purchaseRetailer: { type: 'string' },
          bottleSize: { type: 'string' },
          concentration: { type: 'string' },
          batchCode: { type: 'string' },
        },
      },
      CollectionStats: {
        type: 'object',
        properties: {
          total: { type: 'integer' },
          byStatus: {
            type: 'object',
            properties: {
              wishlist: { type: 'integer' },
              owned: { type: 'integer' },
              tested: { type: 'integer' },
              sampled: { type: 'integer' },
            },
          },
          averageRating: { type: 'number' },
          totalSpent: { type: 'number' },
        },
      },

      // Journal schemas
      JournalEntry: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          userId: { type: 'string', format: 'uuid' },
          fragranceId: { type: 'string', format: 'uuid' },
          stage: { type: 'integer', minimum: 1, maximum: 4 },
          title: { type: 'string' },
          content: { type: 'string' },
          rating: { type: 'integer', minimum: 1, maximum: 5, nullable: true },
          longevityRating: { type: 'integer', minimum: 1, maximum: 10, nullable: true },
          sillageRating: { type: 'integer', minimum: 1, maximum: 10, nullable: true },
          projectionRating: { type: 'integer', minimum: 1, maximum: 10, nullable: true },
          weather: { type: 'string', nullable: true },
          occasion: { type: 'string', nullable: true },
          mood: { type: 'string', nullable: true },
          tags: { type: 'array', items: { type: 'string' } },
          isPrivate: { type: 'boolean', default: true },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
          fragrance: { $ref: '#/components/schemas/Fragrance' },
        },
      },
      JournalCreateRequest: {
        type: 'object',
        required: ['fragranceId', 'stage', 'title', 'content'],
        properties: {
          fragranceId: { type: 'string', format: 'uuid' },
          stage: { type: 'integer', minimum: 1, maximum: 4 },
          title: { type: 'string' },
          content: { type: 'string' },
          rating: { type: 'integer', minimum: 1, maximum: 5 },
          longevityRating: { type: 'integer', minimum: 1, maximum: 10 },
          sillageRating: { type: 'integer', minimum: 1, maximum: 10 },
          projectionRating: { type: 'integer', minimum: 1, maximum: 10 },
          weather: { type: 'string' },
          occasion: { type: 'string' },
          mood: { type: 'string' },
          tags: { type: 'array', items: { type: 'string' } },
          isPrivate: { type: 'boolean' },
        },
      },
      JournalUpdateRequest: {
        type: 'object',
        properties: {
          stage: { type: 'integer', minimum: 1, maximum: 4 },
          title: { type: 'string' },
          content: { type: 'string' },
          rating: { type: 'integer', minimum: 1, maximum: 5 },
          longevityRating: { type: 'integer', minimum: 1, maximum: 10 },
          sillageRating: { type: 'integer', minimum: 1, maximum: 10 },
          projectionRating: { type: 'integer', minimum: 1, maximum: 10 },
          weather: { type: 'string' },
          occasion: { type: 'string' },
          mood: { type: 'string' },
          tags: { type: 'array', items: { type: 'string' } },
          isPrivate: { type: 'boolean' },
        },
      },

      // Comparison schemas
      Comparison: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          userId: { type: 'string', format: 'uuid' },
          name: { type: 'string' },
          fragranceIds: { type: 'array', items: { type: 'string', format: 'uuid' } },
          notes: { type: 'string', nullable: true },
          aiSummary: { type: 'string', nullable: true },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
          fragrances: { type: 'array', items: { $ref: '#/components/schemas/Fragrance' } },
        },
      },
      ComparisonCreateRequest: {
        type: 'object',
        required: ['name', 'fragranceIds'],
        properties: {
          name: { type: 'string' },
          fragranceIds: { type: 'array', items: { type: 'string', format: 'uuid' }, minItems: 2, maxItems: 5 },
          notes: { type: 'string' },
        },
      },
      ComparisonUpdateRequest: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          notes: { type: 'string' },
        },
      },
      ComparisonGenerateRequest: {
        type: 'object',
        required: ['fragranceIds'],
        properties: {
          fragranceIds: { type: 'array', items: { type: 'string', format: 'uuid' }, minItems: 2, maxItems: 5 },
          name: { type: 'string' },
        },
      },

      // Retailer schemas
      RetailerPrice: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          fragranceId: { type: 'string', format: 'uuid' },
          retailerName: { type: 'string' },
          productUrl: { type: 'string', format: 'uri' },
          price: { type: 'number' },
          originalPrice: { type: 'number', nullable: true },
          currency: { type: 'string', default: 'INR' },
          availability: { type: 'string' },
          size: { type: 'string', nullable: true },
          lastChecked: { type: 'string', format: 'date-time' },
          createdAt: { type: 'string', format: 'date-time' },
        },
      },
      RetailerSearchRequest: {
        type: 'object',
        required: ['query'],
        properties: {
          query: { type: 'string', example: 'Nishane Hacivat 50ml' },
          limit: { type: 'integer', minimum: 1, maximum: 20, default: 10 },
        },
      },
      RetailerSearchResponse: {
        type: 'object',
        properties: {
          results: { type: 'array', items: { $ref: '#/components/schemas/RetailerPrice' } },
          query: { type: 'string' },
          took: { type: 'integer' },
        },
      },

      // Export schemas
      ExportRequest: {
        type: 'object',
        required: ['type'],
        properties: {
          type: { type: 'string', enum: ['collection', 'journal', 'comparison', 'prices', 'all'] },
          format: { type: 'string', enum: ['csv', 'json'], default: 'csv' },
          filters: {
            type: 'object',
            properties: {
              status: { type: 'string', enum: ['wishlist', 'owned', 'tested', 'sampled'] },
              stage: { type: 'integer', minimum: 1, maximum: 4 },
              dateFrom: { type: 'string', format: 'date' },
              dateTo: { type: 'string', format: 'date' },
            },
          },
        },
      },

      // Error schemas
      ErrorResponse: {
        type: 'object',
        properties: {
          error: { type: 'string' },
          message: { type: 'string' },
          details: { type: 'array', items: { type: 'object' } },
          timestamp: { type: 'string', format: 'date-time' },
          path: { type: 'string' },
        },
      },
      ValidationErrorResponse: {
        type: 'object',
        properties: {
          error: { type: 'string', example: 'Validation Error' },
          message: { type: 'string' },
          details: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                field: { type: 'string' },
                message: { type: 'string' },
                value: { type: 'string' },
              },
            },
          },
        },
      },

      // Health check
      HealthResponse: {
        type: 'object',
        properties: {
          status: { type: 'string', enum: ['ok', 'degraded', 'down'] },
          timestamp: { type: 'string', format: 'date-time' },
          uptime: { type: 'number' },
          version: { type: 'string' },
          database: { type: 'string', enum: ['connected', 'disconnected'] },
          memory: {
            type: 'object',
            properties: {
              used: { type: 'number' },
              total: { type: 'number' },
              percentage: { type: 'number' },
            },
          },
        },
      },
    },
    responses: {
      UnauthorizedError: {
        description: 'Unauthorized - Invalid or missing token',
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/ErrorResponse' },
            example: { error: 'Unauthorized', message: 'Invalid or expired token' },
          },
        },
      },
      ForbiddenError: {
        description: 'Forbidden - Insufficient permissions',
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/ErrorResponse' },
            example: { error: 'Forbidden', message: 'Insufficient permissions' },
          },
        },
      },
      NotFoundError: {
        description: 'Resource not found',
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/ErrorResponse' },
            example: { error: 'Not Found', message: 'Fragrance not found' },
          },
        },
      },
      ValidationError: {
        description: 'Validation error',
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/ValidationErrorResponse' },
          },
        },
      },
      RateLimitError: {
        description: 'Rate limit exceeded',
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/ErrorResponse' },
            example: { error: 'Too Many Requests', message: 'Rate limit exceeded' },
          },
        },
      },
    },
  },
  security: [{ bearerAuth: [] }],
  paths: {
    '/health': {
      get: {
        tags: ['Health'],
        summary: 'Health check endpoint',
        responses: {
          '200': {
            description: 'Service is healthy',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/HealthResponse' },
              },
            },
          },
        },
      },
    },

    // Auth routes
    '/auth/register': {
      post: {
        tags: ['Authentication'],
        summary: 'Register a new user',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/RegisterRequest' },
            },
          },
        },
        responses: {
          '201': {
            description: 'User registered successfully',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/AuthResponse' },
              },
            },
          },
          '400': { $ref: '#/components/responses/ValidationError' },
          '409': {
            description: 'Email already exists',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
        },
      },
    },
    '/auth/login': {
      post: {
        tags: ['Authentication'],
        summary: 'Login user',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/LoginRequest' },
            },
          },
        },
        responses: {
          '200': {
            description: 'Login successful',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/AuthResponse' },
              },
            },
          },
          '400': { $ref: '#/components/responses/ValidationError' },
          '401': { $ref: '#/components/responses/UnauthorizedError' },
        },
      },
    },
    '/auth/me': {
      get: {
        tags: ['Authentication'],
        summary: 'Get current user profile',
        security: [{ bearerAuth: [] }],
        responses: {
          '200': {
            description: 'User profile',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/User' },
              },
            },
          },
          '401': { $ref: '#/components/responses/UnauthorizedError' },
        },
      },
    },
    '/auth/refresh': {
      post: {
        tags: ['Authentication'],
        summary: 'Refresh access token',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['refreshToken'],
                properties: {
                  refreshToken: { type: 'string' },
                },
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'New access token',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    accessToken: { type: 'string' },
                    refreshToken: { type: 'string' },
                  },
                },
              },
            },
          },
          '401': { $ref: '#/components/responses/UnauthorizedError' },
        },
      },
    },
    '/auth/change-password': {
      post: {
        tags: ['Authentication'],
        summary: 'Change password',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ChangePasswordRequest' },
            },
          },
        },
        responses: {
          '200': {
            description: 'Password changed successfully',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    message: { type: 'string' },
                  },
                },
              },
            },
          },
          '400': { $ref: '#/components/responses/ValidationError' },
          '401': { $ref: '#/components/responses/UnauthorizedError' },
        },
      },
    },

    // Fragrance routes
    '/fragrances': {
      get: {
        tags: ['Fragrances'],
        summary: 'Search fragrances with fuzzy matching',
        parameters: [
          { name: 'q', in: 'query', required: true, schema: { type: 'string' }, description: 'Search query' },
          { name: 'limit', in: 'query', schema: { type: 'integer', minimum: 1, maximum: 50, default: 20 }, description: 'Max results' },
          { name: 'offset', in: 'query', schema: { type: 'integer', minimum: 0, default: 0 }, description: 'Pagination offset' },
          { name: 'brand', in: 'query', schema: { type: 'string' }, description: 'Filter by brand' },
          { name: 'gender', in: 'query', schema: { type: 'string', enum: ['men', 'women', 'unisex'] }, description: 'Filter by gender' },
          { name: 'concentration', in: 'query', schema: { type: 'string' }, description: 'Filter by concentration' },
          { name: 'yearFrom', in: 'query', schema: { type: 'integer' }, description: 'Filter by year (from)' },
          { name: 'yearTo', in: 'query', schema: { type: 'integer' }, description: 'Filter by year (to)' },
          { name: 'verified', in: 'query', schema: { type: 'boolean' }, description: 'Filter verified only' },
        ],
        responses: {
          '200': {
            description: 'Search results',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/FragranceSearchResponse' },
              },
            },
          },
          '400': { $ref: '#/components/responses/ValidationError' },
        },
      },
      post: {
        tags: ['Fragrances'],
        summary: 'Create a new fragrance (manual entry)',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/FragranceCreateRequest' },
            },
          },
        },
        responses: {
          '201': {
            description: 'Fragrance created',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Fragrance' },
              },
            },
          },
          '400': { $ref: '#/components/responses/ValidationError' },
          '401': { $ref: '#/components/responses/UnauthorizedError' },
        },
      },
    },
    '/fragrances/{id}': {
      get: {
        tags: ['Fragrances'],
        summary: 'Get fragrance by ID',
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
        ],
        responses: {
          '200': {
            description: 'Fragrance details',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Fragrance' },
              },
            },
          },
          '404': { $ref: '#/components/responses/NotFoundError' },
        },
      },
      put: {
        tags: ['Fragrances'],
        summary: 'Update fragrance (admin only)',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/FragranceCreateRequest' },
            },
          },
        },
        responses: {
          '200': {
            description: 'Fragrance updated',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Fragrance' },
              },
            },
          },
          '401': { $ref: '#/components/responses/UnauthorizedError' },
          '404': { $ref: '#/components/responses/NotFoundError' },
        },
      },
      delete: {
        tags: ['Fragrances'],
        summary: 'Delete fragrance (admin only)',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
        ],
        responses: {
          '204': { description: 'Fragrance deleted' },
          '401': { $ref: '#/components/responses/UnauthorizedError' },
          '404': { $ref: '#/components/responses/NotFoundError' },
        },
      },
    },
    '/fragrances/search': {
      get: {
        tags: ['Fragrances'],
        summary: 'Advanced fragrance search with filters',
        parameters: [
          { name: 'q', in: 'query', schema: { type: 'string' }, description: 'Search query' },
          { name: 'brand', in: 'query', schema: { type: 'string' } },
          { name: 'gender', in: 'query', schema: { type: 'string', enum: ['men', 'women', 'unisex'] } },
          { name: 'concentration', in: 'query', schema: { type: 'string' } },
          { name: 'yearFrom', in: 'query', schema: { type: 'integer' } },
          { name: 'yearTo', in: 'query', schema: { type: 'integer' } },
          { name: 'notes', in: 'query', schema: { type: 'string' }, description: 'Comma-separated notes' },
          { name: 'accords', in: 'query', schema: { type: 'string' }, description: 'Comma-separated accords' },
          { name: 'limit', in: 'query', schema: { type: 'integer', minimum: 1, maximum: 100, default: 20 } },
          { name: 'offset', in: 'query', schema: { type: 'integer', minimum: 0, default: 0 } },
          { name: 'sortBy', in: 'query', schema: { type: 'string', enum: ['name', 'brand', 'year', 'rating', 'createdAt'], default: 'relevance' } },
          { name: 'sortOrder', in: 'query', schema: { type: 'string', enum: ['asc', 'desc'], default: 'desc' } },
        ],
        responses: {
          '200': {
            description: 'Search results',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/FragranceSearchResponse' },
              },
            },
          },
        },
      },
    },
    '/fragrances/research': {
      post: {
        tags: ['Fragrances'],
        summary: 'Research fragrance on Fragrantica',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/FragranticaResearchRequest' },
            },
          },
        },
        responses: {
          '200': {
            description: 'Research results',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    fragrance: { $ref: '#/components/schemas/Fragrance' },
                    verification: { type: 'object' },
                    classification: { type: 'object' },
                    pipelineVersion: { type: 'string' },
                    completedAt: { type: 'string', format: 'date-time' },
                  },
                },
              },
            },
          },
          '400': { $ref: '#/components/responses/ValidationError' },
          '401': { $ref: '#/components/responses/UnauthorizedError' },
          '404': { $ref: '#/components/responses/NotFoundError' },
        },
      },
    },

    // Collection routes
    '/collection': {
      get: {
        tags: ['Collection'],
        summary: 'Get user\'s fragrance collection',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'status', in: 'query', schema: { type: 'string', enum: ['wishlist', 'owned', 'tested', 'sampled'] } },
          { name: 'limit', in: 'query', schema: { type: 'integer', minimum: 1, maximum: 100, default: 50 } },
          { name: 'offset', in: 'query', schema: { type: 'integer', minimum: 0, default: 0 } },
          { name: 'sortBy', in: 'query', schema: { type: 'string', enum: ['createdAt', 'updatedAt', 'name', 'rating', 'purchaseDate'], default: 'createdAt' } },
          { name: 'sortOrder', in: 'query', schema: { type: 'string', enum: ['asc', 'desc'], default: 'desc' } },
        ],
        responses: {
          '200': {
            description: 'Collection items',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    items: { type: 'array', items: { $ref: '#/components/schemas/CollectionItem' } },
                    total: { type: 'integer' },
                    stats: { $ref: '#/components/schemas/CollectionStats' },
                  },
                },
              },
            },
          },
          '401': { $ref: '#/components/responses/UnauthorizedError' },
        },
      },
      post: {
        tags: ['Collection'],
        summary: 'Add fragrance to collection',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/CollectionCreateRequest' },
            },
          },
        },
        responses: {
          '201': {
            description: 'Item added to collection',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/CollectionItem' },
              },
            },
          },
          '400': { $ref: '#/components/responses/ValidationError' },
          '401': { $ref: '#/components/responses/UnauthorizedError' },
          '404': { $ref: '#/components/responses/NotFoundError' },
          '409': {
            description: 'Fragrance already in collection',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
        },
      },
    },
    '/collection/stats': {
      get: {
        tags: ['Collection'],
        summary: 'Get collection statistics',
        security: [{ bearerAuth: [] }],
        responses: {
          '200': {
            description: 'Collection stats',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/CollectionStats' },
              },
            },
          },
          '401': { $ref: '#/components/responses/UnauthorizedError' },
        },
      },
    },
    '/collection/{id}': {
      get: {
        tags: ['Collection'],
        summary: 'Get collection item by ID',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
        ],
        responses: {
          '200': {
            description: 'Collection item',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/CollectionItem' },
              },
            },
          },
          '401': { $ref: '#/components/responses/UnauthorizedError' },
          '404': { $ref: '#/components/responses/NotFoundError' },
        },
      },
      put: {
        tags: ['Collection'],
        summary: 'Update collection item',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/CollectionUpdateRequest' },
            },
          },
        },
        responses: {
          '200': {
            description: 'Item updated',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/CollectionItem' },
              },
            },
          },
          '400': { $ref: '#/components/responses/ValidationError' },
          '401': { $ref: '#/components/responses/UnauthorizedError' },
          '404': { $ref: '#/components/responses/NotFoundError' },
        },
      },
      delete: {
        tags: ['Collection'],
        summary: 'Remove item from collection',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
        ],
        responses: {
          '204': { description: 'Item removed' },
          '401': { $ref: '#/components/responses/UnauthorizedError' },
          '404': { $ref: '#/components/responses/NotFoundError' },
        },
      },
    },

    // Journal routes
    '/journal': {
      get: {
        tags: ['Journal'],
        summary: 'Get user\'s journal entries',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'fragranceId', in: 'query', schema: { type: 'string', format: 'uuid' } },
          { name: 'stage', in: 'query', schema: { type: 'integer', minimum: 1, maximum: 4 } },
          { name: 'limit', in: 'query', schema: { type: 'integer', minimum: 1, maximum: 100, default: 50 } },
          { name: 'offset', in: 'query', schema: { type: 'integer', minimum: 0, default: 0 } },
          { name: 'sortBy', in: 'query', schema: { type: 'string', enum: ['createdAt', 'updatedAt', 'stage'], default: 'createdAt' } },
          { name: 'sortOrder', in: 'query', schema: { type: 'string', enum: ['asc', 'desc'], default: 'desc' } },
        ],
        responses: {
          '200': {
            description: 'Journal entries',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    entries: { type: 'array', items: { $ref: '#/components/schemas/JournalEntry' } },
                    total: { type: 'integer' },
                  },
                },
              },
            },
          },
          '401': { $ref: '#/components/responses/UnauthorizedError' },
        },
      },
      post: {
        tags: ['Journal'],
        summary: 'Create journal entry',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/JournalCreateRequest' },
            },
          },
        },
        responses: {
          '201': {
            description: 'Entry created',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/JournalEntry' },
              },
            },
          },
          '400': { $ref: '#/components/responses/ValidationError' },
          '401': { $ref: '#/components/responses/UnauthorizedError' },
          '404': { $ref: '#/components/responses/NotFoundError' },
        },
      },
    },
    '/journal/stats': {
      get: {
        tags: ['Journal'],
        summary: 'Get journal statistics',
        security: [{ bearerAuth: [] }],
        responses: {
          '200': {
            description: 'Journal stats',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    totalEntries: { type: 'integer' },
                    byStage: {
                      type: 'object',
                      properties: {
                        1: { type: 'integer' },
                        2: { type: 'integer' },
                        3: { type: 'integer' },
                        4: { type: 'integer' },
                      },
                    },
                    averageRating: { type: 'number' },
                    uniqueFragrances: { type: 'integer' },
                  },
                },
              },
            },
          },
          '401': { $ref: '#/components/responses/UnauthorizedError' },
        },
      },
    },
    '/journal/{id}': {
      get: {
        tags: ['Journal'],
        summary: 'Get journal entry by ID',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
        ],
        responses: {
          '200': {
            description: 'Journal entry',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/JournalEntry' },
              },
            },
          },
          '401': { $ref: '#/components/responses/UnauthorizedError' },
          '404': { $ref: '#/components/responses/NotFoundError' },
        },
      },
      put: {
        tags: ['Journal'],
        summary: 'Update journal entry',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/JournalUpdateRequest' },
            },
          },
        },
        responses: {
          '200': {
            description: 'Entry updated',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/JournalEntry' },
              },
            },
          },
          '400': { $ref: '#/components/responses/ValidationError' },
          '401': { $ref: '#/components/responses/UnauthorizedError' },
          '404': { $ref: '#/components/responses/NotFoundError' },
        },
      },
      delete: {
        tags: ['Journal'],
        summary: 'Delete journal entry',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
        ],
        responses: {
          '204': { description: 'Entry deleted' },
          '401': { $ref: '#/components/responses/UnauthorizedError' },
          '404': { $ref: '#/components/responses/NotFoundError' },
        },
      },
    },

    // Comparison routes
    '/comparison': {
      get: {
        tags: ['Comparison'],
        summary: 'Get user\'s comparisons',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'limit', in: 'query', schema: { type: 'integer', minimum: 1, maximum: 50, default: 20 } },
          { name: 'offset', in: 'query', schema: { type: 'integer', minimum: 0, default: 0 } },
        ],
        responses: {
          '200': {
            description: 'Comparisons list',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    comparisons: { type: 'array', items: { $ref: '#/components/schemas/Comparison' } },
                    total: { type: 'integer' },
                  },
                },
              },
            },
          },
          '401': { $ref: '#/components/responses/UnauthorizedError' },
        },
      },
      post: {
        tags: ['Comparison'],
        summary: 'Create a new comparison',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ComparisonCreateRequest' },
            },
          },
        },
        responses: {
          '201': {
            description: 'Comparison created',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Comparison' },
              },
            },
          },
          '400': { $ref: '#/components/responses/ValidationError' },
          '401': { $ref: '#/components/responses/UnauthorizedError' },
          '404': { $ref: '#/components/responses/NotFoundError' },
        },
      },
    },
    '/comparison/generate': {
      post: {
        tags: ['Comparison'],
        summary: 'Generate comparison with AI summary',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ComparisonGenerateRequest' },
            },
          },
        },
        responses: {
          '200': {
            description: 'Comparison generated',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Comparison' },
              },
            },
          },
          '400': { $ref: '#/components/responses/ValidationError' },
          '401': { $ref: '#/components/responses/UnauthorizedError' },
          '404': { $ref: '#/components/responses/NotFoundError' },
        },
      },
    },
    '/comparison/{id}': {
      get: {
        tags: ['Comparison'],
        summary: 'Get comparison by ID',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
        ],
        responses: {
          '200': {
            description: 'Comparison details',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Comparison' },
              },
            },
          },
          '401': { $ref: '#/components/responses/UnauthorizedError' },
          '404': { $ref: '#/components/responses/NotFoundError' },
        },
      },
      put: {
        tags: ['Comparison'],
        summary: 'Update comparison',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ComparisonUpdateRequest' },
            },
          },
        },
        responses: {
          '200': {
            description: 'Comparison updated',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Comparison' },
              },
            },
          },
          '400': { $ref: '#/components/responses/ValidationError' },
          '401': { $ref: '#/components/responses/UnauthorizedError' },
          '404': { $ref: '#/components/responses/NotFoundError' },
        },
      },
      delete: {
        tags: ['Comparison'],
        summary: 'Delete comparison',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
        ],
        responses: {
          '204': { description: 'Comparison deleted' },
          '401': { $ref: '#/components/responses/UnauthorizedError' },
          '404': { $ref: '#/components/responses/NotFoundError' },
        },
      },
    },

    // Retailer routes
    '/retailers/search': {
      post: {
        tags: ['Retailers'],
        summary: 'Search fragrance prices across Indian retailers',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/RetailerSearchRequest' },
            },
          },
        },
        responses: {
          '200': {
            description: 'Retailer search results',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/RetailerSearchResponse' },
              },
            },
          },
          '400': { $ref: '#/components/responses/ValidationError' },
          '401': { $ref: '#/components/responses/UnauthorizedError' },
        },
      },
    },
    '/retailers/prices/{fragranceId}': {
      get: {
        tags: ['Retailers'],
        summary: 'Get price history for a fragrance',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'fragranceId', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
          { name: 'days', in: 'query', schema: { type: 'integer', minimum: 1, maximum: 365, default: 30 } },
        ],
        responses: {
          '200': {
            description: 'Price history',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    fragranceId: { type: 'string', format: 'uuid' },
                    history: { type: 'array', items: { $ref: '#/components/schemas/RetailerPrice' } },
                  },
                },
              },
            },
          },
          '401': { $ref: '#/components/responses/UnauthorizedError' },
          '404': { $ref: '#/components/responses/NotFoundError' },
        },
      },
    },
    '/retailers/best-price': {
      post: {
        tags: ['Retailers'],
        summary: 'Find best price for a fragrance',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/RetailerSearchRequest' },
            },
          },
        },
        responses: {
          '200': {
            description: 'Best price found',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/RetailerPrice' },
              },
            },
          },
          '400': { $ref: '#/components/responses/ValidationError' },
          '401': { $ref: '#/components/responses/UnauthorizedError' },
          '404': { $ref: '#/components/responses/NotFoundError' },
        },
      },
    },

    // Export routes
    '/export': {
      post: {
        tags: ['Export'],
        summary: 'Export user data',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ExportRequest' },
            },
          },
        },
        responses: {
          '200': {
            description: 'Export file',
            content: {
              'text/csv': { schema: { type: 'string', format: 'binary' } },
              'application/json': { schema: { type: 'object' } },
            },
          },
          '400': { $ref: '#/components/responses/ValidationError' },
          '401': { $ref: '#/components/responses/UnauthorizedError' },
        },
      },
    },
  },
};

module.exports = openapiSpec;