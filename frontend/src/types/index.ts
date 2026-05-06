export type User = {
  id: number;
  username: string;
  email: string;
  first_name?: string;
  last_name?: string;
  bio?: string;
};

export type AuthResponse = {
  access: string;
  refresh: string;
};

export type URLStatus = 'pending' | 'submitted' | 'indexed' | 'failed';

export type URLRecord = {
  id: number;
  url: string;
  status: URLStatus;
  last_checked_at: string | null;
  error_message: string | null;
  created_at: string;
  updated_at: string;
};

export type Submission = {
  id: number;
  created_at: string;
  total_urls: number;
  urls?: URLRecord[];
};

export type DashboardStats = {
  pending: number;
  submitted: number;
  indexed: number;
  failed: number;
  total: number;
};
