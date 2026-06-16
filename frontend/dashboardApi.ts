
import type {
  GetAllQuotesParams,
  GetAllQuotesResponse,
  GetQuoteDetailResponse,
} from "../types/quote/dashboard";

const BASE_URL = import.meta.env.VITE_API_BASE_URL;

export const getAllQuotes = async ({
  status,
  limit = 50,
  nextKey,
  includeResult = true,
}: GetAllQuotesParams = {}): Promise<GetAllQuotesResponse> => {
  try {
    const params = new URLSearchParams();

    params.append("limit", String(limit));
    params.append("include_result", String(includeResult));

    if (status) {
      params.append("status", status);
    }

    if (nextKey) {
      params.append("next_key", nextKey);
    }

    const response = await fetch(`${BASE_URL}/v1/upload-route/quotes?${params.toString()}`);

    if (!response.ok) {
      throw new Error("Failed to fetch quotes");
    }

    return (await response.json()) as GetAllQuotesResponse;
  } catch (error) {
    console.error("Error fetching quotes:", error);
    throw error;
  }
};

export interface GetDashboardSummaryResponse {
  total_customers: number;
  with_quotes: number;
  without_quotes: number;
  total_rfqs: number;
  open_rfqs: number;
  approved: number;
  avg_confidence: number;
  [key: string]: unknown;
}

export const getDashboardSummary = async (): Promise<GetDashboardSummaryResponse> => {
  try {
    const response = await fetch(`${BASE_URL}/v1/dashboard/summary`);

    if (!response.ok) {
      throw new Error("Failed to fetch dashboard summary");
    }

    return (await response.json()) as GetDashboardSummaryResponse;
  } catch (error) {
    console.error("Error fetching dashboard summary:", error);
    throw error;
  }
};

export const getQuoteDetail = async (
  quoteId: string,
  includeResult = true
): Promise<GetQuoteDetailResponse> => {
  try {
    const params = new URLSearchParams();
    params.append("include_result", String(includeResult));

    const response = await fetch(
      `${BASE_URL}/v1/upload-route/quotes/${quoteId}?${params.toString()}`
    );

    if (!response.ok) {
      throw new Error("Failed to fetch quote detail");
    }

    return (await response.json()) as GetQuoteDetailResponse;
  } catch (error) {
    console.error("Error fetching quote detail:", error);
    throw error;
  }
};