import Report from '../models/Report.js';
import { generateReportPDF } from '../services/pdfService.js';
import { createNotification } from '../utils/notification.js';

export const getReports = async (req, res, next) => {
  try {
    const reports = await Report.find({ userId: req.user._id })
      .sort({ weekStart: -1 })
      .limit(12);

    res.json({ success: true, data: reports });
  } catch (error) {
    next(error);
  }
};

export const getReport = async (req, res, next) => {
  try {
    const report = await Report.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!report) {
      return res.status(404).json({ success: false, message: 'Report not found' });
    }

    res.json({ success: true, data: report });
  } catch (error) {
    next(error);
  }
};

export const downloadReportPDF = async (req, res, next) => {
  try {
    const report = await Report.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!report) {
      return res.status(404).json({ success: false, message: 'Report not found' });
    }

    const pdfBuffer = await generateReportPDF(report);

    createNotification(req.user._id, {
      title: 'Report Downloaded',
      description: 'Your weekly wellness report PDF has been downloaded.',
      type: 'report',
    }).catch(() => {});

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=mindspace-report-${report.weekStart.toISOString().split('T')[0]}.pdf`
    );
    res.send(pdfBuffer);
  } catch (error) {
    next(error);
  }
};
