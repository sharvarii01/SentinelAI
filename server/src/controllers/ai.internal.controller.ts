import type { Request, Response } from 'express';
import { aiInternalService } from '../services/ai.internal.service';

export class AIInternalController {
  private checkSecret(req: Request): boolean {
    const secret = req.headers['x-ai-internal-secret'];
    const expected = process.env.AI_INTERNAL_SECRET;
    if (!expected) {
      console.error('AI_INTERNAL_SECRET is not configured');
      return false;
    }
    return secret === expected;
  }

  public handleEvent = async (req: Request, res: Response): Promise<Response> => {
    try {
      if (!this.checkSecret(req)) {
        return res.status(401).json({ error: 'Unauthorized AI internal call' });
      }

      const { cameraId, eventType, severity, confidence, description, bbox, trackId, headcount, imageSnapshot } = req.body;

      if (!cameraId || !eventType) {
        return res.status(400).json({ error: 'Missing cameraId or eventType' });
      }

      const result = await aiInternalService.processAIEvent({
        cameraId,
        eventType,
        severity: severity || 'Medium',
        confidence: confidence || 95.0,
        description: description || `${eventType} detected on ${cameraId}`,
        bbox,
        trackId,
        headcount,
        imageSnapshot,
      });

      return res.status(201).json(result);
    } catch (err: any) {
      return res.status(500).json({ error: 'Failed processing AI event', message: err.message });
    }
  };

  public handleTelemetry = async (req: Request, res: Response): Promise<Response> => {
    try {
      if (!this.checkSecret(req)) {
        return res.status(401).json({ error: 'Unauthorized AI internal call' });
      }

      const {
        cameraId,
        peopleCount,
        objectCount,
        backpackCount,
        handbagCount,
        suitcaseCount,
        fps,
        processingLatency,
        frameWidth,
        frameHeight,
        detections,
      } = req.body;

      if (!cameraId) {
        return res.status(400).json({ error: 'Missing cameraId' });
      }

      await aiInternalService.processTelemetry({
        cameraId,
        peopleCount: peopleCount ?? 0,
        objectCount: objectCount ?? 0,
        backpackCount: backpackCount ?? 0,
        handbagCount: handbagCount ?? 0,
        suitcaseCount: suitcaseCount ?? 0,
        fps: fps ?? 0,
        processingLatency: processingLatency ?? 0,
        frameWidth: frameWidth ?? 1920,
        frameHeight: frameHeight ?? 1080,
        detections: detections ?? [],
      });

      return res.status(200).json({ success: true });
    } catch (err: any) {
      return res.status(500).json({ error: 'Failed processing AI telemetry', message: err.message });
    }
  };

  public handleCameraStatus = async (req: Request, res: Response): Promise<Response> => {
    try {
      if (!this.checkSecret(req)) {
        return res.status(401).json({ error: 'Unauthorized AI internal call' });
      }

      const { cameraId, status, error } = req.body;
      if (!cameraId || !status) {
        return res.status(400).json({ error: 'Missing cameraId or status' });
      }

      await aiInternalService.handleCameraStatus(cameraId, status, error);
      return res.status(200).json({ success: true });
    } catch (err: any) {
      return res.status(500).json({ error: 'Failed updating camera status', message: err.message });
    }
  };
}

export const aiInternalController = new AIInternalController();
