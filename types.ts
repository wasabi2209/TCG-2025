export enum UserRole {
  CEO = 'CEO',
  Leader = 'Leader',
  Finance = 'Finance',
  HR = 'HR',
  Staff = 'Staff',
  Auditor = 'Auditor'
}

export enum TaskStatus {
  Analyzing = 'Đang phân tích',
  InProduction = 'Đang sản xuất',
  Uploaded = 'Đã lên kênh',
  Testing = 'Đang test',
}

export enum ChannelStatus {
  Lead = 'Lead',
  InProgress = 'Đang làm',
  PendingBKT = 'Chờ duyệt BKT',
  BKT = 'Đã BKT',
  Issue = 'Issue',
  Paused = 'Tạm dừng'
}

export enum NetworkType {
  Adsense = 'Adsense',
  CMS = 'CMS',
  MCN = 'MCN',
}

export enum NetworkStatus {
  Active = 'Hoạt động',
  Stopped = 'Ngừng hợp tác',
}

export interface KPITargets {
  revenue: number; // Monthly target
  bktChannels: number; // Monthly target
}


export interface Network {
  id: string; // adsense_id
  name: string;
  email: string;
  created_at: Date;
  status: NetworkStatus;
  note: string;
  type: NetworkType;
  revenue_share_percentage?: number; // Company's net share percentage, e.g., 45 for 45%
}


export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  team_id: string;
  avatar: string;
  join_date: Date;
  kpiTargets?: KPITargets;
}

export interface Team {
  id: string;
  name: string;
  leader_id: string;
  kpiTargets?: KPITargets;
}

export interface Topic {
  id: string;
  name: string;
}

export interface Channel {
  id: string;
  name: string; // The display name of the channel, e.g., "Deep Focus Study Music"
  key: string; // The internal identifier for the task, e.g., "Key #1"
  url: string;
  source_channel_url?: string;
  estimated_rpm?: number;
  bkt_date: Date | null;
  status: ChannelStatus;
  task_status?: TaskStatus;
  topic_id: string;
  assignee_id: string; // Can be empty for unassigned tasks
  subscribers: number;
  country: string;
  adsense_id: string | null;
  network: NetworkType;
  created_at: Date;
}

export interface RevenueRecord {
  id: string;
  channel_id: string;
  date: Date;
  revenue_usd: number;
}