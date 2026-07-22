import React, { createContext, useContext, useMemo } from 'react';
import {
  createComplaint,
  fetchMyComplaints,
  fetchDashboardComplaints,
  fetchComplaintById,
  updateComplaintStatus,
  reassignComplaint,
} from '../services/complaintService';

const ComplaintsContext = createContext(undefined);

/**
 * ComplaintsProvider no longer maintains an in-memory global complaints list or state.
 * With the mock implementation gone, each consuming page/component is now responsible
 * for calling these API service functions and managing its own loading, error, and data states,
 * since the complaints data is fetched directly from the backend database and not cached globally.
 */
export function ComplaintsProvider({ children }) {
  const value = useMemo(
    () => ({
      createComplaint,
      fetchMyComplaints,
      fetchDashboardComplaints,
      fetchComplaintById,
      updateComplaintStatus,
      reassignComplaint,
    }),
    []
  );

  return (
    <ComplaintsContext.Provider value={value}>
      {children}
    </ComplaintsContext.Provider>
  );
}

export function useComplaints() {
  const context = useContext(ComplaintsContext);
  if (context === undefined) {
    throw new Error('useComplaints must be used within a ComplaintsProvider');
  }
  return context;
}