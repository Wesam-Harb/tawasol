// src/api/client.ts

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api/v1";

export interface ApiErrorResponse {
  status: string;
  message: string;
}

export class CustomApiError extends Error {
  statusCode: number;
  status: string;

  constructor(message: string, statusCode: number, status: string = "error") {
    super(message);
    this.name = "CustomApiError";
    this.statusCode = statusCode;
    this.status = status;
  }
}

export interface RequestConfig extends Omit<RequestInit, "body"> {
  data?: unknown;
  params?: Record<string, string | number | boolean | undefined>;
}

export async function apiClient<T>(
  endpoint: string,
  { data, params, headers, ...customConfig }: RequestConfig = {},
): Promise<T> {
  // 1. Build Query Parameters if provided
  let url = `${BASE_URL}${endpoint.startsWith("/") ? endpoint : `/${endpoint}`}`;

  if (params) {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        searchParams.append(key, String(value));
      }
    });
    const queryString = searchParams.toString();
    if (queryString) {
      url += `?${queryString}`;
    }
  }

  // 2. Identify Payload Type
  const isFormData =
    typeof FormData !== "undefined" && data instanceof FormData;

  // 3. Assemble Request Configuration
  const config: RequestInit = {
    method: customConfig.method || (data ? "POST" : "GET"),
    // Sends and receives HTTP-only cookies automatically
    credentials: "include",
    headers: {
      // Do NOT set Content-Type if sending FormData (browser sets boundary automatically)
      ...(!isFormData && { "Content-Type": "application/json" }),
      ...headers,
    },
    ...customConfig,
  };

  // 4. Attach Body
  if (data !== undefined) {
    config.body = isFormData ? data : JSON.stringify(data);
  }

  // 5. Execute Request
  const response = await fetch(url, config);

  // 6. Handle 204 No Content
  if (response.status === 204) {
    return null as T;
  }

  // 7. Parse JSON or Fallback to Text
  const payload = await response.json().catch(() => null);

  // 8. Error Handling
  if (!response.ok) {
    const errorMessage =
      payload?.message ||
      response.statusText ||
      "An unexpected error occurred.";

    throw new CustomApiError(
      errorMessage,
      response.status,
      payload?.status || "error",
    );
  }

  return payload as T;
}
