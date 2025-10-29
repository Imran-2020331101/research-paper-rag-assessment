import mongoose, { Document, Schema } from 'mongoose';

export interface IPaper extends Document {
  _id: string;
  title: string;
  authors: string[];
  year?: number;
  filename: string;
  filePath: string;
  sections: {
    abstract?: string;
    introduction?: string;
    methodology?: string;
    results?: string;
    conclusion?: string;
    references?: string;
  };
  chunks: {
    id: string;
    text: string;
    section: string;
    pageNumber?: number;
    embedding?: number[];
  }[];
  views: number;
  uploadedAt: Date;
}

const paperSchema = new Schema<IPaper>({
  title: { type: String, required: true },
  authors: [{ type: String, required: true }],
  year: { type: Number },
  filename: { type: String, required: true },
  filePath: { type: String, required: true },
  sections: {
    abstract: String,
    introduction: String,
    methodology: String,
    results: String,
    conclusion: String,
    references: String,
  },
  chunks: [{
    id: { type: String, required: true },
    text: { type: String, required: true },
    section: { type: String, required: true },
    pageNumber: Number,
    embedding: [Number]
  }],
  views: {type: Number, default: 0},
  uploadedAt: { type: Date, default: Date.now }
});

export default mongoose.model<IPaper>('Paper', paperSchema);
