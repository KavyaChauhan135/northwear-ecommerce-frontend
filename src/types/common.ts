/** Fields every MongoDB document returned by the API will carry. */
export interface MongoDocument {
  _id: string;
  createdAt: string;
  updatedAt: string;
}

export type RequestStatus = 'idle' | 'loading' | 'succeeded' | 'failed';
