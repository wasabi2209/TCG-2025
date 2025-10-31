import { User, Team, Topic, Channel, RevenueRecord, UserRole, ChannelStatus, NetworkType, Network, NetworkStatus, TaskStatus, KPITargets } from '../types';

// Helper to generate random dates
const generateRandomDate = (start: Date, end: Date): Date => {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
};

// --- BASE DATA ---

const TEAMS: Team[] = [
  { id: 'team-1', name: 'Rồng Vàng', leader_id: 'user-2', kpiTargets: { revenue: 60000, bktChannels: 8 } },
  { id: 'team-2', name: 'Anh', leader_id: 'user-3', kpiTargets: { revenue: 150000, bktChannels: 12 } },
  { id: 'team-3', name: 'Em', leader_id: 'user-4', kpiTargets: { revenue: 120000, bktChannels: 10 } },
  { id: 'team-4', name: 'Mình', leader_id: 'user-5', kpiTargets: { revenue: 180000, bktChannels: 15 } },
  { id: 'team-5', name: 'Là', leader_id: 'user-6', kpiTargets: { revenue: 250000, bktChannels: 20 } },
  { id: 'team-6', name: 'Một', leader_id: 'user-7', kpiTargets: { revenue: 50000, bktChannels: 5 } },
  { id: 'team-7', name: 'Gia', leader_id: 'user-8', kpiTargets: { revenue: 90000, bktChannels: 9 } },
  { id: 'team-8', name: 'Đình', leader_id: 'user-9', kpiTargets: { revenue: 85000, bktChannels: 7 } },
  { id: 'team-9', name: 'Chơi', leader_id: 'user-14', kpiTargets: { revenue: 110000, bktChannels: 11 } },
  { id: 'team-10', name: 'Hết', leader_id: 'user-15', kpiTargets: { revenue: 40000, bktChannels: 4 } },
  { id: 'team-11', name: 'Qua', leader_id: 'user-17', kpiTargets: { revenue: 75000, bktChannels: 6 } },
  { id: 'team-12', name: 'Thanh', leader_id: 'user-18', kpiTargets: { revenue: 130000, bktChannels: 10 } },
  { id: 'team-13', name: 'Xuân', leader_id: 'user-19', kpiTargets: { revenue: 160000, bktChannels: 14 } },
  { id: 'team-14', name: 'Yên', leader_id: 'user-21', kpiTargets: { revenue: 95000, bktChannels: 8 } },
  { id: 'team-15', name: 'Xá', leader_id: 'user-22', kpiTargets: { revenue: 105000, bktChannels: 9 } }
];

const USERS: User[] = [
  { id: 'user-1', name: 'Alex Smith (CEO)', email: 'ceo@example.com', role: UserRole.CEO, team_id: '', avatar: 'https://i.pravatar.cc/150?u=user-1', join_date: new Date(2022, 0, 1) },
  { id: 'user-2', name: 'Kim Thanh Hà', email: 'richardkim@thanglong.net', role: UserRole.Leader, team_id: 'team-1', avatar: 'https://i.pravatar.cc/150?u=user-2', join_date: new Date(2019, 11, 7), kpiTargets: { revenue: 12000, bktChannels: 2 } },
  { id: 'user-3', name: 'Vũ Văn Nghĩa', email: 'nghia@cafnetwork.com', role: UserRole.Leader, team_id: 'team-2', avatar: 'https://i.pravatar.cc/150?u=user-3', join_date: new Date(2019, 11, 7) },
  { id: 'user-4', name: 'Nguyễn Đình Uy', email: 'uy@cafnetwork.com', role: UserRole.Leader, team_id: 'team-3', avatar: 'https://i.pravatar.cc/150?u=user-4', join_date: new Date(2019, 11, 7) },
  { id: 'user-5', name: 'Trần Trung Nghĩa', email: 'nghiat@cafnetwork.com', role: UserRole.Leader, team_id: 'team-4', avatar: 'https://i.pravatar.cc/150?u=user-5', join_date: new Date(2019, 11, 7) },
  { id: 'user-6', name: 'Trần Như Quỳnh', email: 'quynhtran@cafnetwork.com', role: UserRole.Leader, team_id: 'team-5', avatar: 'https://i.pravatar.cc/150?u=user-6', join_date: new Date(2019, 11, 7) },
  { id: 'user-7', name: 'Lê Thị Thảo', email: 'thao@haktbank.com', role: UserRole.Leader, team_id: 'team-6', avatar: 'https://i.pravatar.cc/150?u=user-7', join_date: new Date(2019, 11, 7), kpiTargets: { revenue: 8000, bktChannels: 1 } },
  { id: 'user-8', name: 'Kim Thanh Huyền', email: 'huyenkt@cafnetwork.com', role: UserRole.Leader, team_id: 'team-7', avatar: 'https://i.pravatar.cc/150?u=user-8', join_date: new Date(2019, 11, 7) },
  { id: 'user-9', name: 'Nguyễn Hà Vy', email: 'vy@cafnetwork.com', role: UserRole.Leader, team_id: 'team-8', avatar: 'https://i.pravatar.cc/150?u=user-9', join_date: new Date(2019, 11, 7) },
  { id: 'user-10', name: 'Lê Thái Hưng', email: 'lethaihung96@gmail.com', role: UserRole.Staff, team_id: 'team-7', avatar: 'https://i.pravatar.cc/150?u=user-10', join_date: new Date(2020, 5, 12), kpiTargets: { revenue: 10000, bktChannels: 2 } },
  { id: 'user-11', name: 'Nguyễn Thành Đạt', email: 'datnt@cafnetwork.com', role: UserRole.Staff, team_id: 'team-8', avatar: 'https://i.pravatar.cc/150?u=user-11', join_date: new Date(2021, 2, 20), kpiTargets: { revenue: 11000, bktChannels: 2 } },
  { id: 'user-12', name: 'Bùi Minh Chiến', email: 'chienm@cafnetwork.com', role: UserRole.Staff, team_id: 'team-4', avatar: 'https://i.pravatar.cc/150?u=user-12', join_date: new Date(2022, 8, 1), kpiTargets: { revenue: 15000, bktChannels: 3 } },
  { id: 'user-13', name: 'Cao Văn Danh', email: 'caovandanh0707@gmail.com', role: UserRole.Staff, team_id: 'team-5', avatar: 'https://i.pravatar.cc/150?u=user-13', join_date: new Date(2022, 9, 5), kpiTargets: { revenue: 18000, bktChannels: 4 } },
  { id: 'user-14', name: 'Lương Văn Hiệu', email: 'hieu.luong@cafnetwork.com', role: UserRole.Leader, team_id: 'team-9', avatar: 'https://i.pravatar.cc/150?u=user-14', join_date: new Date(2019, 11, 7) },
  { id: 'user-15', name: 'Trần Thị Diễn', email: 'diem@gmail.com', role: UserRole.Leader, team_id: 'team-10', avatar: 'https://i.pravatar.cc/150?u=user-15', join_date: new Date(2021, 1, 1), kpiTargets: { revenue: 9000, bktChannels: 1 } },
  { id: 'user-16', name: 'Nguyễn Hữu Hùng', email: 'hung372k01@gmail.com', role: UserRole.Staff, team_id: 'team-4', avatar: 'https://i.pravatar.cc/150?u=user-16', join_date: new Date(2023, 4, 15), kpiTargets: { revenue: 14000, bktChannels: 3 } },
  { id: 'user-17', name: 'Phạm Thành Lộc', email: 'locpt@cafnetwork.com', role: UserRole.Leader, team_id: 'team-11', avatar: 'https://i.pravatar.cc/150?u=user-17', join_date: new Date(2019, 11, 7) },
  { id: 'user-18', name: 'Dương Mạnh Tuấn', email: 'tuanvtvgo@gmail.com', role: UserRole.Leader, team_id: 'team-12', avatar: 'https://i.pravatar.cc/150?u=user-18', join_date: new Date(2019, 11, 7) },
  { id: 'user-19', name: 'Vũ Minh Chiến', email: 'chiengold999@gmail.com', role: UserRole.Leader, team_id: 'team-13', avatar: 'https://i.pravatar.cc/150?u=user-19', join_date: new Date(2019, 11, 7) },
  { id: 'user-20', name: 'Nguyễn Văn Đức', email: 'kirishiro01@gmail.com', role: UserRole.Staff, team_id: 'team-5', avatar: 'https://i.pravatar.cc/150?u=user-20', join_date: new Date(2023, 6, 22), kpiTargets: { revenue: 20000, bktChannels: 4 } },
  { id: 'user-21', name: 'Phạm Văn Biền', email: 'tieutan20699@gmail.com', role: UserRole.Leader, team_id: 'team-14', avatar: 'https://i.pravatar.cc/150?u=user-21', join_date: new Date(2019, 11, 7) },
  { id: 'user-22', name: 'Nguyễn Hoàng Nam', email: 'namng12091999@gmail.com', role: UserRole.Leader, team_id: 'team-15', avatar: 'https://i.pravatar.cc/150?u=user-22', join_date: new Date(2019, 11, 7) },
  { id: 'user-finance-1', name: 'Nguyễn Thị Lan (Kế toán)', email: 'ketoan@example.com', role: UserRole.Finance, team_id: '', avatar: 'https://i.pravatar.cc/150?u=user-finance-1', join_date: new Date(2022, 4, 1) },
];

// Programmatically ensure all Leaders and Staff have KPI targets for a complete demo
USERS.forEach(user => {
  if ((user.role === UserRole.Leader || user.role === UserRole.Staff) && !user.kpiTargets) {
    if (user.role === UserRole.Leader) {
      // Leaders have higher targets
      user.kpiTargets = {
        revenue: Math.floor(Math.random() * 10000) + 15000, // 15k - 25k
        bktChannels: Math.floor(Math.random() * 3) + 2, // 2-4 channels
      };
    } else { // Staff
      user.kpiTargets = {
        revenue: Math.floor(Math.random() * 7000) + 8000, // 8k - 15k
        bktChannels: Math.floor(Math.random() * 2) + 2, // 2-3 channels
      };
    }
  }
});


const TOPICS: Topic[] = [
  { id: 'topic-1', name: 'Deep Focus' },
  { id: 'topic-2', name: 'Sleep' },
  { id: 'topic-3', name: 'Meditation' },
  { id: 'topic-4', name: 'ASMR' },
  { id: 'topic-5', name: 'Finance' },
];

const COUNTRIES = ['USA', 'Vietnam', 'India', 'Germany', 'Brazil', 'Japan', 'Spain', 'France', 'UK'];

const networkNames = ['HaktBank', 'Hashtag', 'Big Cat', 'Yeah1 Network', 'POPS Worldwide', 'Metub', 'ScaleLab', 'BroadbandTV'];

const NETWORKS: Network[] = Array.from({ length: 20 }, (_, i) => {
    const networkStatusValues = Object.values(NetworkStatus);
    const networkTypeValues = Object.values(NetworkType);
    const type = networkTypeValues[Math.floor(Math.random() * networkTypeValues.length)];
    const isPartner = type === NetworkType.CMS || type === NetworkType.MCN;

    return {
        id: `pub-${Math.floor(100000000 + Math.random() * 900000000)}`,
        name: isPartner ? `${networkNames[i % networkNames.length]}` : `Adsense Account ${i + 1}`,
        email: `network${i+1}@gmail.com`,
        created_at: generateRandomDate(new Date(2022, 0, 1), new Date()),
        status: networkStatusValues[Math.floor(Math.random() * networkStatusValues.length)],
        note: `Note for network ${i+1}.`,
        type: type,
        revenue_share_percentage: isPartner ? Math.floor(Math.random() * 26) + 20 : undefined, // Company Net %: 20-45%
    }
});

// --- DYNAMIC DATA GENERATION ---

const STAFF_USERS = USERS.filter(u => u.role === UserRole.Staff);
const CHANNELS: Channel[] = [];
const REVENUE_RECORDS: RevenueRecord[] = [];

const channelNames = [
    'Misterio de la Eucaristía', 'Sacred Silence with Christ', 'Heart to Heart with Christ',
    'El Hermoso Cie', 'Five Minutes of Eucharistic Love', 'Espíritu de Dios', 'DIOS TE DICE HOY',
    'El Cuerpo de Cristo Vivo', 'Santos Poderosos', 'Semilla de Cristo', 'Santo Rosario',
    'Oración Bella y Sencilla', 'Prière Miraculeuse avec les Écritures', 'Ambient Study Music',
    'Rain Sounds for Sleep', 'ASMR Whispers & Tingles', 'Zen Meditation Garden', 'Crypto Insights Daily',
    'Nature\'s Lullaby', 'Galactic Dreams Sleepwave', 'Mindful Moments', 'Billionaire Mindset',
    'Peaceful Piano for Healing', 'The Sound of Silence', 'Ethereal Journeys'
];

// Generate Diverse Channels
channelNames.forEach((name, i) => {
    const channelStatusValues = Object.values(ChannelStatus);
    const taskStatusValues = Object.values(TaskStatus);
    
    const status = channelStatusValues[Math.floor(Math.random() * channelStatusValues.length)];
    const assignee = STAFF_USERS[Math.floor(Math.random() * STAFF_USERS.length)];

    // FIX: Ensure channel network type is consistent with its linked network
    const assignedNetwork = Math.random() > 0.4 ? NETWORKS[Math.floor(Math.random() * NETWORKS.length)] : null;

    CHANNELS.push({
        id: `channel-${i + 1}`,
        name: name,
        key: `Key #${i + 1}`,
        url: `https://youtube.com/channel/UC-lHJZR3Gqxm24_Vd_AJ5Yw`,
        source_channel_url: undefined,
        estimated_rpm: undefined,
        bkt_date: status === ChannelStatus.BKT ? generateRandomDate(new Date(2023, 0, 1), new Date()) : null,
        status: status,
        task_status: status === ChannelStatus.InProgress ? taskStatusValues[Math.floor(Math.random() * taskStatusValues.length)] : undefined,
        topic_id: TOPICS[i % TOPICS.length].id,
        assignee_id: assignee.id,
        subscribers: Math.floor(Math.random() * 250000) + 1000,
        country: COUNTRIES[Math.floor(Math.random() * COUNTRIES.length)],
        network: assignedNetwork ? assignedNetwork.type : NetworkType.Adsense, // Use the linked network's type
        adsense_id: assignedNetwork ? assignedNetwork.id : null,
        created_at: generateRandomDate(new Date(2023, 0, 1), new Date()),
    });
});

// Generate Unassigned Channels (for Pending Tasks)
for (let i = 0; i < 4; i++) {
    const id = CHANNELS.length + i + 1;
    CHANNELS.push({
        id: `channel-${id}`,
        name: `Pending Project ${i + 1}`,
        key: `Key #${id}`,
        url: `https://youtube.com/channel/UC-lHJZR3Gqxm24_Vd_AJ5Yw`,
        source_channel_url: 'https://youtube.com/channel/UC-some-source-channel',
        estimated_rpm: Math.floor(Math.random() * 5) + 1,
        bkt_date: null,
        status: ChannelStatus.Lead,
        task_status: TaskStatus.Analyzing,
        topic_id: TOPICS[i % TOPICS.length].id,
        assignee_id: '', // Unassigned
        subscribers: 0,
        country: COUNTRIES[Math.floor(Math.random() * COUNTRIES.length)],
        network: NetworkType.Adsense,
        adsense_id: null,
        created_at: generateRandomDate(new Date(), new Date(new Date().getTime() - 7 * 24 * 60 * 60 * 1000)), // created in last 7 days
    });
}


// Generate Historical Revenue Data
const today = new Date();
const oneYearAgo = new Date(new Date().setFullYear(today.getFullYear() - 1));

CHANNELS.forEach(channel => {
    // Only generate revenue for active or BKT channels
    if (channel.status === ChannelStatus.InProgress || channel.status === ChannelStatus.BKT) {
        for (let d = new Date(oneYearAgo); d <= today; d.setDate(d.getDate() + 1)) {
            // Don't generate revenue before channel creation
            if (d < channel.created_at) continue;

            // Simulate richer, non-zero revenue fluctuation
            const baseRevenue = (channel.subscribers / 1000) * (Math.random() * 1.5 + 0.5); // RPM factor from 0.5 to 2.0
            const dailyFluctuation = (Math.random() - 0.45) * (baseRevenue * 0.7); // Fluctuate by up to 70% of base
            const dayOfWeekEffect = [0.9, 1.0, 1.0, 1.1, 1.2, 1.3, 1.2][d.getDay()]; // Weekend boost
            let revenue = (baseRevenue + dailyFluctuation) * dayOfWeekEffect;
            
            // Ensure a minimum revenue for active/BKT channels to avoid zeros
            if (revenue <= 1) {
              revenue = (Math.random() * 15 + 5) * (channel.subscribers / 50000 + 1); // min revenue based on subs
            }
            
            REVENUE_RECORDS.push({
                id: `rev-${channel.id}-${d.toISOString().split('T')[0]}`,
                channel_id: channel.id,
                date: new Date(d),
                revenue_usd: parseFloat(Math.max(0, revenue).toFixed(2)),
            });
        }
    }
});


export const mockData = {
  users: USERS,
  teams: TEAMS,
  topics: TOPICS,
  channels: CHANNELS,
  revenue: REVENUE_RECORDS,
  networks: NETWORKS,
};