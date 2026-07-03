import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { HiDocumentText, HiArrowDownTray, HiSparkles, HiCalendar } from 'react-icons/hi2';
import { reportAPI, aiAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

const Reports = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [selectedReport, setSelectedReport] = useState(null);

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const res = await reportAPI.getAll();
      setReports(res.data);
    } catch (error) {
      console.error(error);
    }
    setLoading(false);
  };

  const generateReport = async () => {
    setGenerating(true);
    try {
      const res = await aiAPI.generateReport({});
      setReports((prev) => [res.data, ...prev]);
      setSelectedReport(res.data);
      toast.success('Weekly report generated!');
    } catch (error) {
      toast.error(error.message || 'Failed to generate report');
    }
    setGenerating(false);
  };

  const downloadPDF = async (reportId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/reports/${reportId}/pdf`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to download PDF');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `mindspace-report.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      toast.error(error.message || 'Failed to download PDF');
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">
            <span className="gradient-text">Weekly Reports</span>
          </h1>
          <p className="text-gray-400 mt-1">AI-generated wellness summaries</p>
        </div>
        <button onClick={generateReport} disabled={generating} className="btn-primary flex items-center gap-2 disabled:opacity-50">
          <HiSparkles className="text-lg" />
          {generating ? 'Generating...' : 'Generate Report'}
        </button>
      </motion.div>

      {loading ? (
        <LoadingSpinner />
      ) : reports.length ? (
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Report List */}
          <div className="space-y-3">
            {reports.map((report) => (
              <motion.div
                key={report._id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`glass-card p-4 cursor-pointer transition-all ${
                  selectedReport?._id === report._id ? 'border-primary-500/50' : ''
                }`}
                onClick={() => setSelectedReport(report)}
              >
                <div className="flex items-center gap-3">
                  <HiCalendar className="text-primary-400 text-xl" />
                  <div>
                    <p className="text-sm font-medium">
                      {new Date(report.weekStart).toLocaleDateString()} - {new Date(report.weekEnd).toLocaleDateString()}
                    </p>
                    <p className="text-xs text-gray-500">Generated {new Date(report.generatedAt).toLocaleDateString()}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Report Detail */}
          <div className="lg:col-span-2">
            {selectedReport ? (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card p-6 space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold">Weekly Report</h2>
                  <button onClick={() => downloadPDF(selectedReport._id)} className="btn-secondary text-sm flex items-center gap-2">
                    <HiArrowDownTray className="text-lg" /> Download PDF
                  </button>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="stat-card">
                    <p className="text-2xl font-bold gradient-text">{selectedReport.summary?.averageMoodScore || '--'}</p>
                    <p className="text-xs text-gray-400">Avg Mood</p>
                  </div>
                  <div className="stat-card">
                    <p className="text-2xl font-bold text-green-400">{selectedReport.summary?.positiveDays || 0}</p>
                    <p className="text-xs text-gray-400">Positive Days</p>
                  </div>
                  <div className="stat-card">
                    <p className="text-2xl font-bold text-red-400">{selectedReport.summary?.stressfulDays || 0}</p>
                    <p className="text-xs text-gray-400">Stressful Days</p>
                  </div>
                  <div className="stat-card">
                    <p className="text-2xl font-bold text-blue-400">
                      {Object.values(selectedReport.summary?.habitConsistency || {}).length
                        ? Math.round(
                            Object.values(selectedReport.summary.habitConsistency).reduce((a, b) => a + b, 0) /
                              Object.values(selectedReport.summary.habitConsistency).length
                          )
                        : 0}
                      %
                    </p>
                    <p className="text-xs text-gray-400">Habit Consistency</p>
                  </div>
                </div>

                {selectedReport.summary?.moodSummary && (
                  <div>
                    <h3 className="text-sm font-semibold text-primary-400 mb-2">Mood Summary</h3>
                    <p className="text-sm text-gray-300">{selectedReport.summary.moodSummary}</p>
                  </div>
                )}

                {selectedReport.summary?.suggestions?.length > 0 && (
                  <div>
                    <h3 className="text-sm font-semibold text-primary-400 mb-2">AI Suggestions</h3>
                    <div className="space-y-2">
                      {selectedReport.summary.suggestions.map((s, i) => (
                        <div key={i} className="flex items-start gap-2 text-sm text-gray-300">
                          <span className="text-primary-400 mt-0.5">•</span>
                          {s}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {selectedReport.summary?.rawReport && (
                  <div>
                    <h3 className="text-sm font-semibold text-primary-400 mb-2">Detailed Report</h3>
                    <p className="text-sm text-gray-300 whitespace-pre-wrap">{selectedReport.summary.rawReport}</p>
                  </div>
                )}

                <p className="text-xs text-gray-500 italic">
                  This is general wellness guidance, not medical advice.
                </p>
              </motion.div>
            ) : (
              <div className="glass-card p-12 text-center">
                <HiDocumentText className="text-4xl text-gray-600 mx-auto mb-4" />
                <p className="text-gray-400">Select a report to view details</p>
              </div>
            )}
          </div>
        </div>
      ) : (
        <EmptyState
          icon={HiDocumentText}
          title="No reports yet"
          description="Generate your first weekly wellness report"
          action={
            <button onClick={generateReport} className="btn-primary">
              Generate Report
            </button>
          }
        />
      )}
    </div>
  );
};

export default Reports;
