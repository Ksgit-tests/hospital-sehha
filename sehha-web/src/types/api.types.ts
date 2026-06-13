// ============================================
// CONTRATS API GÉNÉRIQUES — Sehha
// ============================================

// Réponse standard du backend Laravel
export interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
  errors?: Record<string, string[]>; // Erreurs de validation (422)
}

// Pagination cursor-based (en-têtes Link + X-Has-Next-Page)
export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    current_page: number;
    total?: number;
  };
}

// En-têtes de pagination cursor-based
export interface PaginationHeaders {
  link?: string; // Header Link (next/prev)
  "x-has-next-page"?: string; // "true" | "false"
}

// Curseurs de pagination
export interface PaginationCursors {
  next_cursor?: string;
  prev_cursor?: string;
  has_next: boolean;
}

// Codes d'erreur HTTP standards de Sehha
export type ApiErrorCode = 401 | 403 | 404 | 422 | 429 | 503;

export interface ApiError {
  code: ApiErrorCode;
  message: string;
  errors?: Record<string, string[]>; // Validation fields (422)
}
