---
applyTo: '**'
---

# Research Paper RAG Assessment - AI Coding Guidelines

## Project Overview

This is a **Research Paper Assistant RAG (Retrieval-Augmented Generation) System** designed to help researchers efficiently query and understand academic papers. The system allows users to upload PDF research papers, process them into searchable chunks, and query them using natural language.

## Tech Stack & Architecture

### Core Technologies
- **Backend**: Node.js + TypeScript + Express
- **Database**: MongoDB (paper metadata, query history)
- **Vector Database**: Qdrant (embeddings and similarity search)
- **PDF Processing**: pdf-parse library
- **File Upload**: Multer middleware
- **Environment**: ES Modules (type: "module" in package.json)

### System Architecture
```
Client Request → Express API → PDF Processing → Chunking → Embeddings → Qdrant Storage
                           ↓
Query Processing → Vector Search → Context Retrieval → Response Generation
```

## Project Structure

```
src/
├── app.ts                    # Express application setup
├── server.ts                 # Server entry point
├── config/
│   ├── index.ts             # Environment configuration
│   └── database.ts          # MongoDB connection
├── models/
│   └── paper.ts             # Paper MongoDB schema
├── api/
│   ├── paperController.ts   # Paper upload/management endpoints
│   └── queryController.ts   # Query/search endpoints
├── services/
│   └── qdrantService.ts     # Vector database operations
└── middleware/
    └── errorHandler.ts      # Global error handling
```

## Core Features Implementation

### 1. Document Ingestion System
- **Endpoint**: `POST /api/papers/upload`
- **Functionality**: Upload PDF, extract text, create chunks, store metadata
- **File Processing**: PDF parsing with section detection
- **Chunking Strategy**: Text split by sentences with 500-character chunks
- **Storage**: MongoDB for metadata, Qdrant for vectors

### 2. Paper Management
- **List Papers**: `GET /api/papers`
- **Get Paper**: `GET /api/papers/:id`
- **Delete Paper**: `DELETE /api/papers/:id`
- **Paper Stats**: `GET /api/papers/:id/stats`

### 3. Query System
- **Search**: `POST /api/query`
- **Query History**: `GET /api/queries/history`
- **Popular Queries**: `GET /api/analytics/popular`

## Coding Guidelines

### 1. TypeScript Standards
- **Strict Mode**: Always use strict TypeScript configuration
- **Type Safety**: Define interfaces for all data structures
- **ES Modules**: Use `.js` extensions in imports (required for ES modules)
- **Async/Await**: Prefer async/await over promises
- **Error Handling**: Proper try-catch blocks with typed errors

### 2. API Design Principles
- **RESTful Routes**: Follow REST conventions
- **Response Format**: Consistent JSON responses with `success`, `data`, `error` fields
- **Status Codes**: Proper HTTP status codes (200, 201, 400, 404, 500)
- **Input Validation**: Validate all incoming requests
- **Error Messages**: Clear, actionable error messages

### 3. Database Guidelines
- **MongoDB Models**: Use Mongoose with TypeScript interfaces
- **Schema Design**: Define clear schemas with validation
- **Connection Handling**: Robust connection with retry logic
- **Data Consistency**: Ensure data integrity across operations

### 4. Vector Database (Qdrant)
- **Collection Management**: Use consistent collection naming
- **Point Structure**: Standardized payload structure for papers
- **Search Optimization**: Efficient vector search queries
- **Error Handling**: Graceful handling of Qdrant connection issues

### 5. File Processing
- **PDF Parsing**: Extract text while preserving structure
- **Chunking Strategy**: Semantic chunking to preserve context
- **Section Detection**: Identify paper sections (Abstract, Introduction, etc.)
- **Memory Management**: Handle large files efficiently

### 6. Security & Performance
- **File Validation**: Only allow PDF files, size limits
- **Input Sanitization**: Clean all user inputs
- **Rate Limiting**: Consider implementing for production
- **Memory Usage**: Efficient buffer handling for file uploads

## Implementation Standards

### Error Handling Pattern
```typescript
try {
  // Operation logic
  res.json({ success: true, data: result });
} catch (error) {
  console.error('Operation error:', error);
  res.status(500).json({
    success: false,
    error: 'Descriptive error message'
  });
}
```

### Response Format Standard
```typescript
// Success Response
{
  "success": true,
  "data": { /* actual data */ }
}

// Error Response
{
  "success": false,
  "error": "Error message",
  "message": "Additional context" // optional
}
```

### MongoDB Schema Pattern
```typescript
interface IModel extends Document {
  _id: string;
  // ... fields
  createdAt: Date;
  updatedAt: Date;
}

const schema = new Schema<IModel>({
  // ... field definitions
}, { timestamps: true });
```

## Development Workflow

### 1. Environment Setup
- Use `npm install` to install dependencies
- Configure environment variables in `.env`
- Ensure MongoDB and Qdrant are running
- Run `npm run build` then `npm start`

### 2. Testing Strategy
- Test all API endpoints with sample data
- Verify PDF upload and processing
- Test vector search functionality
- Validate error handling scenarios

### 3. Code Quality
- Follow TypeScript strict mode
- Use meaningful variable and function names
- Add comments for complex logic
- Keep functions focused and single-purpose
- Implement proper logging

## Key Considerations

### 1. Simplicity First
- Focus on core functionality over advanced features
- Keep the implementation straightforward and maintainable
- Avoid over-engineering solutions

### 2. Error Resilience
- Handle all possible error scenarios
- Provide meaningful error messages
- Implement graceful degradation

### 3. Data Flow
- PDF Upload → Text Extraction → Chunking → Embedding → Storage
- Query → Vector Search → Context Assembly → Response

### 4. Performance
- Efficient PDF processing
- Optimized vector search
- Proper database indexing
- Memory-conscious file handling

## Environment Configuration

Required environment variables:
```
NODE_ENV=development
PORT=3000
MONGODB_URI=mongodb://localhost:27017/research-papers
QDRANT_HOST=http://localhost:6333
QDRANT_API_KEY=optional
CORS_ORIGINS=http://localhost:3000
MAX_FILE_SIZE=10mb
```

## Common Patterns to Follow

1. **Controller Methods**: Always async, proper error handling
2. **Service Layer**: Business logic separated from controllers
3. **Database Operations**: Use proper MongoDB queries with error handling
4. **File Operations**: Stream-based processing for large files
5. **Vector Operations**: Batch operations when possible

## Anti-Patterns to Avoid

1. **Synchronous Operations**: Avoid blocking operations
2. **Hardcoded Values**: Use configuration and environment variables
3. **Poor Error Handling**: Don't let errors crash the application
4. **Memory Leaks**: Properly close streams and connections
5. **Inconsistent APIs**: Maintain consistent response formats

This project prioritizes **functionality, simplicity, and reliability** over complex features. Focus on building a solid foundation that can be extended later.