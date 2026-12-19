import fs from 'fs';
import type { Request, Response } from 'express';
import { cameraService } from '../services/camera.service';

export class CameraController {
  public getCameras = async (_req: Request, res: Response): Promise<Response> => {
    try {
      const cameras = await cameraService.getAllCameras();
      return res.json(cameras);
    } catch (err: any) {
      return res.status(500).json({ error: 'Failed fetching cameras', message: err.message });
    }
  };

  public getCameraById = async (req: Request, res: Response): Promise<Response> => {
    try {
      const cameraId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const camera = await cameraService.getCameraById(cameraId);
      if (!camera) {
        return res.status(404).json({ error: 'Camera not found' });
      }
      return res.json(camera);
    } catch (err: any) {
      return res.status(500).json({ error: 'Failed fetching camera', message: err.message });
    }
  };

  public getCameraHealth = async (req: Request, res: Response): Promise<Response> => {
    try {
      const cameraId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const health = await cameraService.getCameraHealth(cameraId);
      if (!health) {
        return res.status(404).json({ error: 'Camera health not found' });
      }
      return res.json(health);
    } catch (err: any) {
      return res.status(500).json({ error: 'Failed fetching camera health', message: err.message });
    }
  };

  public createCamera = async (req: Request, res: Response): Promise<Response> => {
    try {
      const { id, name, location, zone, status, resolution, fps, videoFile } = req.body;
      if (!id || !name || !location || !zone) {
        return res.status(400).json({ error: 'Missing required camera fields (id, name, location, zone)' });
      }
      const camera = await cameraService.createCamera({
        id,
        name,
        location,
        zone,
        status,
        resolution,
        fps,
        videoFile,
      });
      return res.status(201).json(camera);
    } catch (err: any) {
      return res.status(500).json({ error: 'Failed creating camera', message: err.message });
    }
  };

  public updateCamera = async (req: Request, res: Response): Promise<Response> => {
    try {
      const cameraId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const updated = await cameraService.updateCamera(cameraId, req.body);
      return res.json(updated);
    } catch (err: any) {
      return res.status(500).json({ error: 'Failed updating camera', message: err.message });
    }
  };

  public deleteCamera = async (req: Request, res: Response): Promise<Response> => {
    try {
      const cameraId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const deleted = await cameraService.deleteCamera(cameraId);
      return res.json({ success: true, deleted });
    } catch (err: any) {
      return res.status(500).json({ error: 'Failed deleting camera', message: err.message });
    }
  };

  public startCamera = async (req: Request, res: Response): Promise<Response> => {
    try {
      const cameraId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const result = await cameraService.startCamera(cameraId);
      return res.json(result);
    } catch (err: any) {
      return res.status(500).json({ error: 'Failed to start camera processing', message: err.message });
    }
  };

  public stopCamera = async (req: Request, res: Response): Promise<Response> => {
    try {
      const cameraId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const result = await cameraService.stopCamera(cameraId);
      return res.json(result);
    } catch (err: any) {
      return res.status(500).json({ error: 'Failed to stop camera processing', message: err.message });
    }
  };

  public streamCamera = async (req: Request, res: Response): Promise<void> => {
    const cameraId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const cameraFilePath = await cameraService.getVideoFilePath(cameraId);
    if (!cameraFilePath || !fs.existsSync(cameraFilePath)) {
      res.status(404).json({ error: 'Camera feed unavailable' });
      return;
    }

    const stat = fs.statSync(cameraFilePath);
    const fileSize = stat.size;
    const range = req.headers.range;

    if (!range) {
      res.writeHead(200, {
        'Content-Type': 'video/mp4',
        'Content-Length': fileSize,
      });
      fs.createReadStream(cameraFilePath).pipe(res);
      return;
    }

    const parts = range.replace(/bytes=/, '').split('-');
    const start = parseInt(parts[0], 10);
    const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
    const chunkSize = end - start + 1;

    const stream = fs.createReadStream(cameraFilePath, { start, end });
    res.writeHead(206, {
      'Content-Range': `bytes ${start}-${end}/${fileSize}`,
      'Accept-Ranges': 'bytes',
      'Content-Length': chunkSize,
      'Content-Type': 'video/mp4',
    });

    stream.pipe(res);
  };
}

export const cameraController = new CameraController();
