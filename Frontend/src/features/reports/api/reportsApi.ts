import { api } from '@/lib/axios'
import type { ReportFilters, ReportsResponse, ReportStatusUpdate, CreateReportPayload } from '../types'
import type { ApiResponse } from '@/types/api';

interface PageParams {page?: number; limit?: number}


// _______________________ GET Reports (admin/moderator) _______________
export const getReports = async ({
  status, type, page=1, limit= 10
}: ReportFilters & PageParams): Promise<ReportsResponse> => {

  const {data} = await api.get<ApiResponse<ReportsResponse>>("/reports", {
    params: {page, limit, ...(status && {status}), ...(type && {type})}, 
  }); 

  return data.data; 
}

//____________________ GET My Reports _______________________________
export const getMyReports = async ({page = 1, limit= 10}: PageParams): Promise<ReportsResponse> => {
  const { data } = await api.get<ApiResponse<ReportsResponse>>("/reports/my-reports", {
    params: {page, limit}, 
  }); 
  return data.data;   
}; 

//___________________ PATCH Report (admin/moderator) __________________
export const updateReportStatus= async (p: {
  reportId: string; 
  status: ReportStatusUpdate; 
  adminMsg?: string; 
}): Promise<void> => {
  await api.patch(`/reports/${p.reportId}/status`, {status: p.status, adminMsg: p.adminMsg}); 
}; 

//___________________ DELETE Report (admin) _________________________
export const deleteReport = async (reportId: string) : Promise<void> => {
  await api.delete(`/reports/${reportId}`); 
}; 


// __________________ Create Report (open to any) _____________________
export async function createReport(payload: CreateReportPayload) {
  await api.post('/reports', payload)
}



