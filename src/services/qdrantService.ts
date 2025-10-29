import { QdrantClient } from "@qdrant/js-client-rest";
import { randomUUID } from "crypto";

export interface QdrantPoint {
  id: number | string;
  vector: number[];
  payload?: {
    paperId?: string;
    section?: string;
    chunkId?: string;
    title?: string;
    authors?: string[];
    pageNumber?: number;
  };
}

export interface SearchResult {
  section: string;
  result: {
    points: QdrantSearchPoint[];
  };
}

export interface QdrantSearchPoint {
  id: string | number;
  version: number;
  score: number;
  payload?: Record<string, unknown> | null | undefined;
  vector?: Record<string, unknown> | number[] | number[][] | null | undefined;
  shard_key?: string | number | Record<string, unknown> | null | undefined;
  order_value?: number | Record<string, unknown> | null | undefined;
}

export class QdrantService {
  private client: QdrantClient;
  private defaultCollection: string = "papers";

  constructor(collection: string = "papers") {
    this.client = new QdrantClient({
      url: process.env.QDRANT_HOST || "https://f1e275e3-11eb-4c8d-ac0b-d1e7db4d5c0c.us-east4-0.gcp.cloud.qdrant.io",
      apiKey: process.env.QDRANT_API_KEY,
    });
    this.defaultCollection = collection;
  }

  /**
   * Upload/upsert points to Qdrant collection
   */
  async uploadPoints(transformedPoints: QdrantPoint[], collection?: string): Promise<any> {
    try {
      const targetCollection = collection || this.defaultCollection;
      
      console.log(`Uploading ${transformedPoints.length} points to collection: ${targetCollection}`);
      
      const operationInfo = await this.client.upsert(targetCollection, {
        wait: true, 
        points: transformedPoints,
      });

      console.log('Successfully uploaded points to Qdrant:', {
        status: operationInfo.status,
        operation_id: operationInfo.operation_id,
        points_count: transformedPoints.length
      });

      return operationInfo;
    } catch (error) {
      console.error('Error uploading points to Qdrant:', {
        error: error instanceof Error ? error.message : error,
        points_count: transformedPoints.length,
        collection: collection || this.defaultCollection
      });
      throw new Error("Failed to upload to Qdrant...");
    }
  }

  /**
   * Perform search in Qdrant
   */
  async search(queryVector: number[], limit: number = 10, collection?: string): Promise<any> {
    try {
      const targetCollection = collection || this.defaultCollection;
      
      const result = await this.client.query(targetCollection, {
        query: queryVector,
        limit: limit,      
        with_payload: true,      
      });

      return result;
    } catch (error) {
      console.error('Error performing search:', error);
      throw error;
    }
  }

  /**
   * Delete points by paper ID
   */
  async deletePointsByPaperId(paperId: string, collection?: string): Promise<any> {
    try {
      const targetCollection = collection || this.defaultCollection;
      
      const deleteResult = await this.client.delete(targetCollection, {
        filter: {
          must: [
            {
              key: "paperId",
              match: { value: paperId }
            }
          ]
        }
      });
      
      console.log(`Delete operation completed for paper ${paperId}:`, {
        status: deleteResult.status,
        operation_id: deleteResult.operation_id
      });
      
      return deleteResult;
    } catch (error) {
      console.error(`Error deleting points for paper ${paperId}:`, error);
      throw new Error(`Failed to delete vector entries for paper: ${paperId}`);
    }
  }
}

export const qdrantService = new QdrantService();
export default QdrantService;