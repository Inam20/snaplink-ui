export interface User {
  id:        string;
  name:      string;
  email:     string;
  createdAt: string;
}

export interface AuthResponse {
  user:  User;
  token: string;
}

export interface Link {
  id:          string;
  code:        string;
  originalUrl: string;
  shortUrl:    string;
  alias?:      string | null;
  title?:      string | null;
  clickCount:  number;
  active:      boolean;
  expiresAt?:  string | null;
  createdAt:   string;
}

export interface LinkStats {
  totalClicks:     number;
  clicksByDay:     { date: string; count: number }[];
  clicksByBrowser: { browser: string; count: number }[];
  clicksByOs:      { os: string; count: number }[];
  clicksByDevice:  { device: string; count: number }[];
  recentClicks:    { clickedAt: string; browser?: string | null; os?: string | null; referer?: string | null }[];
}

export interface CreateLinkDto {
  originalUrl: string;
  alias?:      string;
  title?:      string;
  expiresAt?:  string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data?:   T;
}