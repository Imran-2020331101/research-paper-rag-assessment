import { Request, Response } from 'express';
import multer from 'multer';
import Paper from '../models/paper.js';
import { qdrantService } from '../services/qdrantService.js';
import pdfParse from 'pdf-parse';

// Configure multer for file uploads
const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      const error = new Error('Only PDF files are allowed') as any;
      cb(error, false);
    }
  }
});

class PaperController {
  upload = upload.single('file');

  async uploadPaper(req: Request, res: Response) {
    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          error: 'No file provided'
        });
      }

      // Parse PDF
      const pdfData = await pdfParse(req.file.buffer);
      const text = pdfData.text;
      
      // Extract basic metadata
      const title = text.split('\n')[0]?.trim() || req.file.originalname;
      const authors = ['Unknown']; // Simple extraction
      
      // Create chunks (simple implementation)
      const chunks = this.createChunks(text);
      
      // Save to database
      const paper = new Paper({
        title,
        authors,
        filename: req.file.originalname,
        filePath: `uploads/${Date.now()}-${req.file.originalname}`,
        chunks,
        sections: {
          abstract: this.extractSection(text, 'abstract'),
          introduction: this.extractSection(text, 'introduction'),
          methodology: this.extractSection(text, 'methodology'),
          results: this.extractSection(text, 'results'),
          conclusion: this.extractSection(text, 'conclusion'),
        }
      });

      const savedPaper = await paper.save();

      res.status(201).json({
        success: true,
        data: {
          id: savedPaper._id,
          title: savedPaper.title,
          authors: savedPaper.authors,
          filename: savedPaper.filename
        }
      });
    } catch (error) {
      console.error('Upload error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to process PDF'
      });
    }
  }

  async getAllPapers(req: Request, res: Response) {
    try {
      const papers = await Paper.find({}, {
        title: 1,
        authors: 1,
        filename: 1,
        uploadedAt: 1
      });

      res.json({
        success: true,
        data: papers
      });
    } catch (error) {
      console.error('Get papers error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch papers'
      });
    }
  }

  async getById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const paper = await Paper.findById(id);
      
      if (!paper) {
        return res.status(404).json({
          success: false,
          error: 'Paper not found'
        });
      }

      res.json({
        success: true,
        data: paper
      });
    } catch (error) {
      console.error('Get paper error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch paper'
      });
    }
  }

  async deleteById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const paper = await Paper.findByIdAndDelete(id);
      
      if (!paper) {
        return res.status(404).json({
          success: false,
          error: 'Paper not found'
        });
      }

      res.json({
        success: true,
        message: 'Paper deleted successfully'
      });
    } catch (error) {
      console.error('Delete paper error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to delete paper'
      });
    }
  }

  async getPaperStats(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const paper = await Paper.findById(id);
      
      if (!paper) {
        return res.status(404).json({
          success: false,
          error: 'Paper not found'
        });
      }

      const stats = {
        totalChunks: paper.chunks.length,
        sections: Object.keys(paper.sections).filter(key => paper.sections[key as keyof typeof paper.sections]),
        uploadedAt: paper.uploadedAt
      };

      res.json({
        success: true,
        data: stats
      });
    } catch (error) {
      console.error('Get paper stats error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch paper stats'
      });
    }
  }

  private createChunks(text: string) {
    // Simple chunking strategy
    const sentences = text.split(/[.!?]+/);
    const chunks = [];
    let currentChunk = '';
    let chunkId = 1;

    for (const sentence of sentences) {
      if (currentChunk.length + sentence.length > 500) {
        if (currentChunk.trim()) {
          chunks.push({
            id: `chunk_${chunkId++}`,
            text: currentChunk.trim(),
            section: 'content',
          });
        }
        currentChunk = sentence + '. ';
      } else {
        currentChunk += sentence + '. ';
      }
    }

    if (currentChunk.trim()) {
      chunks.push({
        id: `chunk_${chunkId}`,
        text: currentChunk.trim(),
        section: 'content',
      });
    }

    return chunks;
  }

  private extractSection(text: string, sectionName: string): string | undefined {
    // Simple section extraction - look for section headers
    const patterns = {
      abstract: /abstract[:\s]/i,
      introduction: /introduction[:\s]/i,
      methodology: /method|methodology[:\s]/i,
      results: /results?[:\s]/i,
      conclusion: /conclusion[:\s]/i,
    };

    const pattern = patterns[sectionName as keyof typeof patterns];
    if (pattern) {
      const match = text.match(pattern);
      if (match) {
        const startIndex = match.index || 0;
        const sectionText = text.slice(startIndex, startIndex + 1000);
        return sectionText.split('\n').slice(0, 10).join('\n');
      }
    }
    return undefined;
  }
}

export default new PaperController();
