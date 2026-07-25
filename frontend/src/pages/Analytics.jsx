import React, { useState, useEffect } from 'react';
import DashboardLayout from '../components/layout/DashboardLayout';
import { useComplaints } from '../context/ComplaintsContext';
import Button from '../components/ui/Button';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

const STATUS_COLORS = {
  submitted: '#74777f',
  acknowledged: '#2d476f',
  in_progress: '#006a61',
  resolved: '#002045',
};

export default function Analytics() {
  const { fetchDashboardComplaints } = useComplaints();

  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadAnalytics = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchDashboardComplaints();
      setComplaints(data.complaints || []);
    } catch (err) {
      setError(
        err?.response?.data?.error?.message ||
          err?.message ||
          'Failed to load analytics data. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnalytics();
  }, []);

  const totalComplaints = complaints.length;

  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();
  const resolvedThisMonth = complaints.filter((c) => {
    if (c.status !== 'resolved') return false;
    const date = new Date(c.updatedAt || c.updated_at);
    return (
      date.getFullYear() === currentYear && date.getMonth() === currentMonth
    );
  }).length;

  const resolvedComplaints = complaints.filter((c) => c.status === 'resolved');
  let avgResolutionTime = 'N/A';
  if (resolvedComplaints.length > 0) {
    const totalDays = resolvedComplaints.reduce((acc, curr) => {
      const diffMs =
        new Date(curr.updatedAt || curr.updated_at) -
        new Date(curr.createdAt || curr.created_at);
      const diffDays = diffMs / (1000 * 60 * 60 * 24);
      return acc + diffDays;
    }, 0);
    avgResolutionTime = `${(totalDays / resolvedComplaints.length).toFixed(1)} days`;
  }

  const activeOfficers = new Set(
    complaints
      .map((c) => c.assignedTo || c.assigned_to)
      .filter((id) => id !== null && id !== undefined && id !== '')
  ).size;

  const categoriesMap = {};
  complaints.forEach((c) => {
    const cat = c.category || 'other';
    categoriesMap[cat] = (categoriesMap[cat] || 0) + 1;
  });
  const categoryData = Object.entries(categoriesMap).map(([name, count]) => ({
    name: name.charAt(0).toUpperCase() + name.slice(1).replace('_', ' '),
    count,
  }));

  const statusMap = {};
  complaints.forEach((c) => {
    const status = c.status || 'submitted';
    statusMap[status] = (statusMap[status] || 0) + 1;
  });
  const statusData = Object.entries(statusMap).map(([name, count]) => ({
    name: name.charAt(0).toUpperCase() + name.slice(1).replace('_', ' '),
    value: count,
    rawName: name,
  }));

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div>
          <h1 className="font-display-md text-headline-lg md:text-display-md font-bold text-primary">
            Analytics Overview
          </h1>
          <p className="font-body-sm text-on-surface-variant mt-1">
            Real-time municipal complaints trends and resolution performance metrics.
          </p>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 bg-white rounded-3xl border border-outline-variant/30">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary/20 border-t-primary" />
            <p className="mt-4 font-body-sm text-on-surface-variant">
              Computing analytics metrics...
            </p>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-error/20 bg-error-container/20 p-10 text-center">
            <span className="material-symbols-outlined text-error text-3xl mb-2">warning</span>
            <p className="font-body-sm text-error font-medium">{error}</p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="mt-4"
              onClick={loadAnalytics}
            >
              Try Again
            </Button>
          </div>
        ) : (
          <>
            {/* Stats Bento Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white border border-outline-variant/40 rounded-3xl p-5 bento-card flex flex-col justify-between shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="font-label-caps text-xs text-on-surface-variant uppercase tracking-wider">
                    Total Complaints
                  </span>
                  <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                    <span className="material-symbols-outlined text-xl">insights</span>
                  </div>
                </div>
                <span className="font-display-md text-3xl font-bold text-primary mt-4">
                  {totalComplaints}
                </span>
              </div>

              <div className="bg-white border border-outline-variant/40 rounded-3xl p-5 bento-card flex flex-col justify-between shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="font-label-caps text-xs text-on-surface-variant uppercase tracking-wider">
                    Resolved (Month)
                  </span>
                  <div className="w-9 h-9 rounded-xl bg-secondary-container text-on-secondary-container flex items-center justify-center">
                    <span className="material-symbols-outlined text-xl">check_circle</span>
                  </div>
                </div>
                <span className="font-display-md text-3xl font-bold text-primary mt-4">
                  {resolvedThisMonth}
                </span>
              </div>

              <div className="bg-white border border-outline-variant/40 rounded-3xl p-5 bento-card flex flex-col justify-between shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="font-label-caps text-xs text-on-surface-variant uppercase tracking-wider">
                    Avg. Resolution
                  </span>
                  <div className="w-9 h-9 rounded-xl bg-tertiary-fixed text-on-tertiary-fixed-variant flex items-center justify-center">
                    <span className="material-symbols-outlined text-xl">schedule</span>
                  </div>
                </div>
                <span className="font-display-md text-2xl md:text-3xl font-bold text-primary mt-4">
                  {avgResolutionTime}
                </span>
              </div>

              <div className="bg-white border border-outline-variant/40 rounded-3xl p-5 bento-card flex flex-col justify-between shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="font-label-caps text-xs text-on-surface-variant uppercase tracking-wider">
                    Active Officers
                  </span>
                  <div className="w-9 h-9 rounded-xl bg-primary-fixed text-on-primary-fixed-variant flex items-center justify-center">
                    <span className="material-symbols-outlined text-xl">badge</span>
                  </div>
                </div>
                <span className="font-display-md text-3xl font-bold text-primary mt-4">
                  {activeOfficers}
                </span>
              </div>
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Bar Chart: Categories */}
              <div className="bg-white border border-outline-variant/40 rounded-3xl p-6 flex flex-col shadow-sm">
                <h3 className="font-headline-md font-semibold text-primary text-lg mb-6 flex items-center gap-2">
                  <span className="material-symbols-outlined text-secondary">bar_chart</span>
                  Complaints by Category
                </h3>
                <div className="h-[320px] w-full flex-1">
                  {categoryData.length === 0 ? (
                    <div className="h-full flex items-center justify-center text-on-surface-variant/40 text-sm font-body-sm">
                      No category data available
                    </div>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={categoryData}
                        margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                      >
                        <XAxis
                          dataKey="name"
                          stroke="#43474e"
                          fontSize={11}
                          tickLine={false}
                        />
                        <YAxis
                          stroke="#43474e"
                          fontSize={11}
                          tickLine={false}
                        />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#ffffff',
                            border: '1px solid #c4c6cf',
                            borderRadius: '12px',
                            fontFamily: 'Inter, sans-serif',
                            fontSize: '12px',
                          }}
                        />
                        <Bar
                          dataKey="count"
                          fill="#002045"
                          radius={[6, 6, 0, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </div>

              {/* Pie Chart: Status */}
              <div className="bg-white border border-outline-variant/40 rounded-3xl p-6 flex flex-col shadow-sm">
                <h3 className="font-headline-md font-semibold text-primary text-lg mb-6 flex items-center gap-2">
                  <span className="material-symbols-outlined text-secondary">pie_chart</span>
                  Complaints by Status
                </h3>
                <div className="h-[320px] w-full flex-1">
                  {statusData.length === 0 ? (
                    <div className="h-full flex items-center justify-center text-on-surface-variant/40 text-sm font-body-sm">
                      No status data available
                    </div>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={statusData}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          outerRadius={90}
                          labelLine={false}
                          label={({ name, percent }) =>
                            `${name} (${(percent * 100).toFixed(0)}%)`
                          }
                          style={{
                            fontFamily: 'Inter, sans-serif',
                            fontSize: '11px',
                          }}
                        >
                          {statusData.map((entry, index) => (
                            <Cell
                              key={`cell-${index}`}
                              fill={STATUS_COLORS[entry.rawName] || '#006a61'}
                            />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#ffffff',
                            border: '1px solid #c4c6cf',
                            borderRadius: '12px',
                            fontFamily: 'Inter, sans-serif',
                            fontSize: '12px',
                          }}
                        />
                        <Legend
                          verticalAlign="bottom"
                          height={36}
                          iconType="circle"
                          iconSize={8}
                          wrapperStyle={{
                            fontFamily: 'Inter, sans-serif',
                            fontSize: '11px',
                            paddingTop: '10px',
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}

