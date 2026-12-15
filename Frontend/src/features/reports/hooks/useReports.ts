import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getReports, getMyReports, updateReportStatus, deleteReport } from "../api/reportsApi";
import type {ReportFilters} from "../types"


const LIMIT = 10; 

//helper function to calculate the next page
const nextPage = (last: {page: number; limit: number; total: number}) => {
   return  last.page * last.limit < last.total? last.page +1 : undefined; 
}

//infiniteQuery to get the list of reports for Admin/Moderator 
export const useReports = (filters: ReportFilters) => {
   return useInfiniteQuery({
        queryKey: ["reports","list", filters], 
        queryFn: ({pageParam}) => getReports({...filters, page: pageParam, limit: LIMIT}), 
            initialPageParam: 1, 
            getNextPageParam: nextPage, 
    }); 
}


//infiniteQuery to get myReports which is like reports by the user
export const useMyReports = () => {
    return useInfiniteQuery({
        queryKey: ["reports", "mine"], 
        queryFn: ({pageParam}) => getMyReports({page: pageParam, limit: LIMIT}), 
        initialPageParam: 1, 
        getNextPageParam: nextPage,
    }); 
}

//update report using useMutation Hook for Admin/Moderator
export const useUpdateReportStatus = () => {
    const queryClient = useQueryClient(); 
    return useMutation({
        mutationFn: updateReportStatus, 
        onSuccess: () => queryClient.invalidateQueries({queryKey: ["reports"]})
    });
}; 


//delete report hook using useMutation Hook for Admin/Moderator
export const useDeleteReport = () => {
    const queryClient = useQueryClient(); 
    return useMutation({
        mutationFn: deleteReport, 
        onSuccess: () => queryClient.invalidateQueries({queryKey: ["reports"]}), 

    });
}; 