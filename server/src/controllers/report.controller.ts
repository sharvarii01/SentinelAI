import type { Request, Response } from 'express';
import { reportService } from '../services/report.service';

export class ReportController {
  public getReports = async (req: Request, res: Response): Promise<Response> => {
    try {
      const reports = await reportService.getAllReports({
        type: req.query.type as string,
        period: req.query.period as string,
      });
      return res.json(reports);
    } catch (err: any) {
      return res.status(500).json({ error: 'Failed fetching reports', message: err.message });
    }
  };

  public getReportById = async (req: Request, res: Response): Promise<Response> => {
    try {
      const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const report = await reportService.getReportById(id);
      if (!report) {
        return res.status(404).json({ error: 'Report not found' });
      }
      return res.json(report);
    } catch (err: any) {
      return res.status(500).json({ error: 'Failed fetching report', message: err.message });
    }
  };

  public generateReport = async (req: Request, res: Response): Promise<Response> => {
    try {
      const { type, dateRange } = req.body;
      const created = await reportService.generateReport(type, dateRange);
      return res.status(201).json(created);
    } catch (err: any) {
      return res.status(500).json({ error: 'Failed generating report', message: err.message });
    }
  };

  public exportReport = async (req: Request, res: Response): Promise<Response> => {
    try {
      const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const report = await reportService.getReportById(id);
      if (!report) {
        return res.status(404).json({ error: 'Report not found' });
      }
      return res.json({
        exportDate: new Date().toISOString(),
        format: req.query.format || 'JSON',
        report,
      });
    } catch (err: any) {
      return res.status(500).json({ error: 'Failed exporting report', message: err.message });
    }
  };

  public exportCSV = async (_req: Request, res: Response): Promise<void> => {
    try {
      const csv = await reportService.exportIncidentsCSV();
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="sentinelai-incidents.csv"');
      res.status(200).send(csv);
    } catch (err: any) {
      res.status(500).json({ error: 'Failed exporting CSV', message: err.message });
    }
  };
}

export const reportController = new ReportController();
