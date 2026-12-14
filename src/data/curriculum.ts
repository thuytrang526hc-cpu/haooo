import { AppProgress, ArenaQuestion, EnergyTopic } from '../types';

export const STORAGE_KEY = 'biet_doi_nang_luong_progress_v1';

export const POSITIVE_FEEDBACK = [
  'Tuyệt vời! Em thật thông minh!',
  'Chính xác! Em đã khám phá thêm một bí mật khoa học!',
  'Xuất sắc! Một ngôi sao dành cho em!',
  'Chúc mừng nhà khoa học nhí!',
];

export const ENCOURAGE_FEEDBACK = [
  'Em hãy quan sát kỹ hơn nhé!',
  'Gần đúng rồi! Hãy thử lại nào!',
  'Robot ENER sẽ giúp em bằng một gợi ý nhỏ!',
  'Cố lên! Mỗi lần thử là một lần học thêm điều mới.',
];

export function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export interface MindMapNode {
  id: string;
  branch: EnergyTopic;
  title: string;
  summary: string;
  examples: string[];
  narration: string;
}

export const MINDMAP_BRANCHES: {
  id: EnergyTopic;
  title: string;
  subtitle: string;
  accentHex: string;
  bgTint: string;
  borderHex: string;
  nodes: MindMapNode[];
}[] = [
  {
    id: 'light',
    title: 'ÁNH SÁNG',
    subtitle: 'Nguồn sáng, sự truyền thẳng & tạo bóng',
    accentHex: '#D97706',
    bgTint: '#FFFBEB',
    borderHex: '#FCD34D',
    nodes: [
      {
        id: 'light-1',
        branch: 'light',
        title: 'Vật phát sáng và vật được chiếu sáng',
        summary:
          'Vật tự phát ra ánh sáng gọi là vật phát sáng (như Mặt Trời, ngọn nến đang cháy, bóng đèn đang sáng). Vật nhận ánh sáng từ vật phát sáng hắt lại gọi là vật được chiếu sáng (như Mặt Trăng, quyển sách, cái bàn).',
        examples: ['Mặt Trời tự phát sáng', 'Mặt Trăng được Mặt Trời chiếu sáng', 'Quyển sách dưới ánh đèn'],
        narration:
          'Vật phát sáng là vật tự phát ra ánh sáng như Mặt Trời hay đèn đang bật. Vật được chiếu sáng nhận ánh sáng từ nơi khác chiếu vào như Mặt Trăng hay quyển sách.',
      },
      {
        id: 'light-2',
        branch: 'light',
        title: 'Vai trò của ánh sáng đối với sự sống',
        summary:
          'Ánh sáng giúp thực vật quang hợp để lớn lên, giúp con người nhìn rõ mọi vật, sưởi ấm cơ thể và tổng hợp vitamin D. Ánh sáng cũng giúp động vật tìm kiếm thức ăn, di chuyển và sinh tồn.',
        examples: ['Cây xanh vươn về phía ánh sáng', 'Học sinh đọc sách nơi đủ sáng', 'Động vật kiếm ăn ban ngày'],
        narration:
          'Ánh sáng giúp cây xanh quang hợp, giúp con người nhìn rõ mọi vật và khỏe mạnh, đồng thời giúp động vật tìm thức ăn và di chuyển.',
      },
      {
        id: 'light-3',
        branch: 'light',
        title: 'Sự truyền ánh sáng',
        summary:
          'Trong môi trường trong suốt và đồng tính (như không khí, nước sạch, thủy tinh đồng nhất), ánh sáng truyền đi theo đường thẳng.',
        examples: ['Tia nắng xuyên qua kẽ lá thành đường thẳng', 'Tia đèn pin chiếu thẳng'],
        narration:
          'Trong không khí hoặc môi trường trong suốt và đồng tính, ánh sáng luôn truyền đi theo đường thẳng.',
      },
      {
        id: 'light-4',
        branch: 'light',
        title: 'Vật cho ánh sáng truyền qua và vật cản ánh sáng',
        summary:
          'Vật cho ánh sáng truyền qua như tấm kính trong, nước trong. Vật cản ánh sáng như tấm gỗ, quyển sách, xoong nhôm sẽ chặn đường truyền của ánh sáng và tạo ra bóng tối ở phía sau.',
        examples: ['Tấm kính trong cho ánh sáng đi qua', 'Cánh cửa gỗ cản sáng và tạo bóng'],
        narration:
          'Tấm kính trong cho ánh sáng truyền qua. Quyển sách, cánh cửa gỗ hay xoong nhôm cản ánh sáng và tạo thành bóng phía sau vật.',
      },
    ],
  },
  {
    id: 'sound',
    title: 'ÂM THANH',
    subtitle: 'Sự rung động, lan truyền & bảo vệ đôi tai',
    accentHex: '#0284C7',
    bgTint: '#F0F9FF',
    borderHex: '#7DD3FC',
    nodes: [
      {
        id: 'sound-1',
        branch: 'sound',
        title: 'Vật phát ra âm thanh',
        summary:
          'Mọi vật khi phát ra âm thanh đều rung động. Khi ngừng rung động, vật sẽ ngừng phát ra âm thanh.',
        examples: ['Mặt trống rung khi gõ dùi', 'Dây đàn ghi-ta rung khi gảy', 'Cổ họng rung khi ta nói'],
        narration:
          'Khi phát ra âm thanh, các vật đều rung động. Ví dụ như mặt trống rung khi gõ hoặc dây đàn rung khi gảy.',
      },
      {
        id: 'sound-2',
        branch: 'sound',
        title: 'Sự lan truyền âm thanh',
        summary:
          'Âm thanh có thể truyền qua chất khí (không khí), chất lỏng (nước) và chất rắn (gỗ, kim loại, tường). Càng ra xa nguồn âm, âm thanh nghe càng nhỏ.',
        examples: ['Nghe tiếng trống trường qua không khí', 'Áp tai xuống bàn nghe tiếng gõ truyền qua gỗ'],
        narration:
          'Âm thanh truyền được qua chất rắn, chất lỏng và chất khí. Càng đứng xa nguồn âm, ta nghe âm thanh càng nhỏ dần.',
      },
      {
        id: 'sound-3',
        branch: 'sound',
        title: 'Âm thanh trong cuộc sống',
        summary:
          'Âm thanh xung quanh chúng ta rất phong phú: tiếng chim hót, tiếng suối chảy, tiếng trò chuyện, tiếng nhạc cụ, tiếng còi xe...',
        examples: ['Tiếng thầy cô giảng bài', 'Tiếng mưa rơi', 'Tiếng đàn hát vui tươi'],
        narration:
          'Cuộc sống tràn ngập âm thanh đa dạng như tiếng nói cười, tiếng thiên nhiên và âm nhạc.',
      },
      {
        id: 'sound-4',
        branch: 'sound',
        title: 'Vai trò của âm thanh trong cuộc sống',
        summary:
          'Âm thanh giúp con người giao tiếp, học tập, thưởng thức âm nhạc và báo hiệu nguy hiểm (tiếng còi báo cháy, tiếng trống báo giờ).',
        examples: ['Giao tiếp với bạn bè và gia đình', 'Nghe tiếng còi xe cứu thương để nhường đường'],
        narration:
          'Âm thanh giúp chúng ta giao tiếp, học tập, thư giãn với âm nhạc và nhận biết các tín hiệu cảnh báo.',
      },
      {
        id: 'sound-5',
        branch: 'sound',
        title: 'Cách làm phát ra âm thanh ở một số nhạc cụ',
        summary:
          'Có nhiều cách làm nhạc cụ rung để phát ra âm thanh: gõ vào trống hoặc chuông, gảy dây đàn ghi-ta, thổi sáo làm cột không khí bên trong rung động.',
        examples: ['Gõ dùi lên mặt trống', 'Gảy dây đàn ghi-ta', 'Thổi vào ống sáo'],
        narration:
          'Ta làm nhạc cụ phát ra âm thanh bằng cách gõ vào trống, gảy dây đàn hoặc thổi vào ống sáo để tạo ra sự rung động.',
      },
      {
        id: 'sound-6',
        branch: 'sound',
        title: 'Tiếng ồn và ô nhiễm tiếng ồn',
        summary:
          'Tiếng ồn to và kéo dài gây mệt mỏi, mất ngủ, giảm thính lực. Cần giảm ô nhiễm tiếng ồn bằng cách trồng cây xanh, dựng tấm cách âm, không bấm còi gần trường học, bệnh viện và không mở loa quá to.',
        examples: ['Trồng nhiều cây xanh quanh nhà', 'Giữ trật tự nơi công cộng và bệnh viện'],
        narration:
          'Tiếng ồn lớn kéo dài gây hại cho tai và sức khỏe. Em hãy giữ trật tự, trồng cây xanh và tránh tạo tiếng ồn lớn.',
      },
    ],
  },
  {
    id: 'heat',
    title: 'NHIỆT',
    subtitle: 'Nhiệt độ, sự truyền nhiệt & tính dẫn nhiệt',
    accentHex: '#EA580C',
    bgTint: '#FFF7ED',
    borderHex: '#FDBA74',
    nodes: [
      {
        id: 'heat-1',
        branch: 'heat',
        title: 'Nóng, lạnh và nhiệt độ',
        summary:
          'Vật nóng hơn có nhiệt độ cao hơn, vật lạnh hơn có nhiệt độ thấp hơn. Để đo chính xác nhiệt độ của vật hoặc cơ thể, ta dùng nhiệt kế (đơn vị thường dùng là độ C: °C).',
        examples: ['Nước đá khoảng 0°C', 'Nước đang sôi 100°C', 'Nhiệt độ cơ thể khỏe mạnh khoảng 37°C'],
        narration:
          'Vật nóng có nhiệt độ cao hơn vật lạnh. Ta dùng nhiệt kế với đơn vị độ C để đo chính xác nhiệt độ.',
      },
      {
        id: 'heat-2',
        branch: 'heat',
        title: 'Sự truyền nhiệt',
        summary:
          'Khi hai vật có nhiệt độ khác nhau tiếp xúc nhau, nhiệt luôn truyền từ vật nóng hơn sang vật lạnh hơn cho đến khi nhiệt độ của chúng bằng nhau.',
        examples: ['Đặt thìa vào bát canh nóng, thìa nóng dần lên', 'Nước nóng truyền nhiệt làm tan viên đá'],
        narration:
          'Nhiệt luôn truyền từ vật nóng hơn sang vật lạnh hơn cho tới khi hai vật có nhiệt độ bằng nhau.',
      },
      {
        id: 'heat-3',
        branch: 'heat',
        title: 'Ứng dụng tính dẫn nhiệt của vật',
        summary:
          'Kim loại (nhôm, đồng, sắt) dẫn nhiệt tốt nên dùng làm thân xoong, nồi, ấm đun nước. Gỗ, nhựa, vải, không khí dẫn nhiệt kém nên dùng làm tay cầm nồi, lót tay, áo ấm.',
        examples: ['Thân xoong bằng nhôm để nấu chín thức ăn nhanh', 'Tay cầm bằng nhựa hoặc gỗ để không bị bỏng'],
        narration:
          'Kim loại như nhôm dẫn nhiệt tốt dùng làm thân nồi. Gỗ và nhựa dẫn nhiệt kém dùng làm tay cầm để bảo vệ tay khỏi bị bỏng.',
      },
    ],
  },
];

export interface MindMapKeyword {
  id: string;
  label: string;
  targetBranch: EnergyTopic;
}

export const MINDMAP_KEYWORDS: MindMapKeyword[] = [
  { id: 'kw-1', label: 'Vật cho ánh sáng truyền qua', targetBranch: 'light' },
  { id: 'kw-2', label: 'Truyền theo đường thẳng', targetBranch: 'light' },
  { id: 'kw-3', label: 'Vật rung động phát âm', targetBranch: 'sound' },
  { id: 'kw-4', label: 'Giảm ô nhiễm tiếng ồn', targetBranch: 'sound' },
  { id: 'kw-5', label: 'Đo bằng nhiệt kế (°C)', targetBranch: 'heat' },
  { id: 'kw-6', label: 'Nhôm dẫn nhiệt tốt hơn nhựa', targetBranch: 'heat' },
];

export interface SortableMaterial {
  id: string;
  name: string;
  lightGroup: 'pass' | 'block';
  heatGroup: 'good' | 'poor';
  hintLight: string;
  hintHeat: string;
}

export const LAB_MATERIALS: SortableMaterial[] = [
  {
    id: 'glass',
    name: 'Tấm kính trong',
    lightGroup: 'pass',
    heatGroup: 'poor',
    hintLight: 'Ta có thể nhìn xuyên qua tấm kính vì ánh sáng đi qua được.',
    hintHeat: 'Thủy tinh (kính) dẫn nhiệt kém hơn kim loại.',
  },
  {
    id: 'book',
    name: 'Quyển sách',
    lightGroup: 'block',
    heatGroup: 'poor',
    hintLight: 'Quyển sách làm bằng giấy dày nên cản đường truyền của ánh sáng.',
    hintHeat: 'Giấy dẫn nhiệt rất kém.',
  },
  {
    id: 'pot',
    name: 'Xoong nhôm',
    lightGroup: 'block',
    heatGroup: 'good',
    hintLight: 'Kim loại nhôm đục nên không cho ánh sáng truyền qua.',
    hintHeat: 'Nhôm là kim loại dẫn nhiệt tốt, giúp nấu chín thức ăn nhanh!',
  },
  {
    id: 'door',
    name: 'Cánh cửa gỗ',
    lightGroup: 'block',
    heatGroup: 'poor',
    hintLight: 'Cánh cửa gỗ dày cản ánh sáng hoàn toàn và tạo bóng.',
    hintHeat: 'Gỗ dẫn nhiệt kém nên thường dùng làm tay cầm nồi.',
  },
];

export interface NoiseOption {
  id: 'A' | 'B' | 'C' | 'D' | 'E';
  label: string;
  isCorrect: boolean;
  feedback: string;
}

export const NOISE_CITY_OPTIONS: NoiseOption[] = [
  {
    id: 'A',
    label: 'Lắp ống giảm âm thanh cho động cơ ô tô, xe máy.',
    isCorrect: true,
    feedback: 'Chính xác! Ống giảm thanh giúp tiếng động cơ êm ái hơn nhiều.',
  },
  {
    id: 'B',
    label: 'Treo biển báo cấm bấm còi ở những nơi gần bệnh viện, trường học.',
    isCorrect: true,
    feedback: 'Tuyệt vời! Bệnh nhân và học sinh cần không gian yên tĩnh.',
  },
  {
    id: 'C',
    label: 'Dựng các tấm cách âm ngăn đường cao tốc với khu dân cư ven đường.',
    isCorrect: true,
    feedback: 'Xuất sắc! Tấm cách âm chặn bớt tiếng ồn từ xe cộ đi vào nhà dân.',
  },
  {
    id: 'D',
    label: 'Nô đùa, hò hét trong nhà khi mẹ đang ốm.',
    isCorrect: false,
    feedback: 'Ôi, hò hét lớn sẽ gây ồn ào và làm mẹ mệt hơn đấy! Em chọn lại các việc làm giúp giảm tiếng ồn nhé.',
  },
  {
    id: 'E',
    label: 'Trồng cây xanh xung quanh nhà.',
    isCorrect: true,
    feedback: 'Đúng rồi! Tán lá cây xanh giúp hấp thụ và làm dịu tiếng ồn rất tốt.',
  },
];

export const ARENA_QUESTIONS: ArenaQuestion[] = [
  {
    id: 1,
    topic: 'light',
    question: 'Vật nào sau đây tự phát sáng?',
    options: [
      { key: 'A', text: 'Mặt Trăng.' },
      { key: 'B', text: 'Mặt Trời.' },
      { key: 'C', text: 'Quyển sách.' },
      { key: 'D', text: 'Chiếc bàn.' },
    ],
    correctKey: 'B',
    explanation: 'Mặt Trời là ngôi sao tự phát ra ánh sáng, còn Mặt Trăng, quyển sách và chiếc bàn chỉ được chiếu sáng.',
  },
  {
    id: 2,
    topic: 'light',
    question: 'Vật nào cho ánh sáng truyền qua?',
    options: [
      { key: 'A', text: 'Tấm kính trong.' },
      { key: 'B', text: 'Tấm gỗ.' },
      { key: 'C', text: 'Quyển vở.' },
      { key: 'D', text: 'Xoong nhôm.' },
    ],
    correctKey: 'A',
    explanation: 'Tấm kính trong suốt cho ánh sáng truyền qua hầu hết, còn tấm gỗ, quyển vở và xoong nhôm cản ánh sáng.',
  },
  {
    id: 3,
    topic: 'light',
    question: 'Trong môi trường trong suốt và đồng tính, ánh sáng truyền theo đường nào?',
    options: [
      { key: 'A', text: 'Đường cong.' },
      { key: 'B', text: 'Đường tròn.' },
      { key: 'C', text: 'Đường thẳng.' },
      { key: 'D', text: 'Đường gấp khúc.' },
    ],
    correctKey: 'C',
    explanation: 'Trong không khí hoặc môi trường trong suốt và đồng tính, ánh sáng luôn truyền đi theo đường thẳng.',
  },
  {
    id: 4,
    topic: 'light',
    question: 'Bóng của vật xuất hiện khi nào?',
    options: [
      { key: 'A', text: 'Khi vật cản đường truyền của ánh sáng.' },
      { key: 'B', text: 'Khi không có ánh sáng.' },
      { key: 'C', text: 'Khi vật phát ra âm thanh.' },
      { key: 'D', text: 'Khi vật nóng lên.' },
    ],
    correctKey: 'A',
    explanation: 'Khi ánh sáng truyền thẳng gặp vật cản sáng, phía sau vật xuất hiện vùng tối gọi là bóng của vật.',
  },
  {
    id: 5,
    topic: 'sound',
    question: 'Khi phát ra âm thanh, vật thường có hiện tượng gì?',
    options: [
      { key: 'A', text: 'Phát sáng.' },
      { key: 'B', text: 'Đổi màu.' },
      { key: 'C', text: 'Tan chảy.' },
      { key: 'D', text: 'Rung động.' },
    ],
    correctKey: 'D',
    explanation: 'Mọi vật khi phát ra âm thanh đều rung động (như mặt trống, dây đàn hay dây thanh quản).',
  },
  {
    id: 6,
    topic: 'sound',
    question: 'Âm thanh có thể truyền qua những môi trường nào?',
    options: [
      { key: 'A', text: 'Chỉ chất khí.' },
      { key: 'B', text: 'Chất rắn, chất lỏng và chất khí.' },
      { key: 'C', text: 'Chỉ chất lỏng.' },
      { key: 'D', text: 'Chỉ chất rắn.' },
    ],
    correctKey: 'B',
    explanation: 'Âm thanh truyền được qua cả ba môi trường: chất rắn, chất lỏng và chất khí.',
  },
  {
    id: 7,
    topic: 'sound',
    question: 'Việc làm nào giúp giảm ô nhiễm tiếng ồn?',
    options: [
      { key: 'A', text: 'Bấm còi xe liên tục.' },
      { key: 'B', text: 'Mở loa thật to.' },
      { key: 'C', text: 'Trồng cây xanh.' },
      { key: 'D', text: 'Hò hét trong lớp.' },
    ],
    correctKey: 'C',
    explanation: 'Cây xanh giúp hấp thụ và cản bớt âm thanh, góp phần giảm ô nhiễm tiếng ồn hiệu quả.',
  },
  {
    id: 8,
    topic: 'heat',
    question: 'Dụng cụ nào dùng để đo nhiệt độ?',
    options: [
      { key: 'A', text: 'Thước kẻ.' },
      { key: 'B', text: 'Đồng hồ.' },
      { key: 'C', text: 'Cân.' },
      { key: 'D', text: 'Nhiệt kế.' },
    ],
    correctKey: 'D',
    explanation: 'Nhiệt kế là dụng cụ chuyên dùng để đo nhiệt độ của vật hoặc cơ thể.',
  },
  {
    id: 9,
    topic: 'heat',
    question: 'Nhiệt truyền theo chiều nào?',
    options: [
      { key: 'A', text: 'Từ vật nóng hơn sang vật lạnh hơn.' },
      { key: 'B', text: 'Từ vật lạnh hơn sang vật nóng hơn.' },
      { key: 'C', text: 'Không truyền giữa các vật.' },
      { key: 'D', text: 'Luôn truyền từ dưới lên trên.' },
    ],
    correctKey: 'A',
    explanation: 'Nhiệt luôn tự truyền từ vật có nhiệt độ cao hơn (nóng hơn) sang vật có nhiệt độ thấp hơn (lạnh hơn).',
  },
  {
    id: 10,
    topic: 'heat',
    question: 'Vật nào dẫn nhiệt tốt nhất trong các vật sau?',
    options: [
      { key: 'A', text: 'Gỗ.' },
      { key: 'B', text: 'Nhựa.' },
      { key: 'C', text: 'Nhôm.' },
      { key: 'D', text: 'Vải.' },
    ],
    correctKey: 'C',
    explanation: 'Nhôm là kim loại dẫn nhiệt tốt, còn gỗ, nhựa và vải là những vật liệu dẫn nhiệt kém.',
  },
  {
    id: 11,
    topic: 'heat',
    question: 'Vì sao tay cầm của nhiều loại xoong, nồi được làm bằng nhựa chịu nhiệt hoặc gỗ?',
    options: [
      { key: 'A', text: 'Vì dẫn nhiệt tốt.' },
      { key: 'B', text: 'Vì dẫn nhiệt kém, giúp hạn chế bị bỏng.' },
      { key: 'C', text: 'Vì phát sáng.' },
      { key: 'D', text: 'Vì tạo ra âm thanh.' },
    ],
    correctKey: 'B',
    explanation: 'Nhựa chịu nhiệt và gỗ dẫn nhiệt kém nên tay cầm không bị quá nóng, bảo vệ tay người nấu khỏi bị bỏng.',
  },
  {
    id: 12,
    topic: 'light',
    question: 'Buổi sáng, bóng của ngôi nhà thường đổ về phía nào?',
    options: [
      { key: 'A', text: 'Đông.' },
      { key: 'B', text: 'Nam.' },
      { key: 'C', text: 'Bắc.' },
      { key: 'D', text: 'Tây.' },
    ],
    correctKey: 'D',
    explanation: 'Buổi sáng Mặt Trời mọc ở phía Đông, ánh sáng chiếu từ Đông sang Tây nên bóng của ngôi nhà đổ về phía Tây.',
  },
];

export const DEFAULT_PROGRESS: AppProgress = {
  studentName: '',
  studentClass: '',
  warmupReflection: '',
  soundEnabled: true,
  musicEnabled: false,

  mindmap: {
    viewedNodeIds: [],
    dragQuizDone: false,
    score: 0,
  },

  light: {
    sortingDone: false,
    sortingScore: 0,
    shadowStageDone: false,
    shadowStageScore: 0,
    houseCompassDone: false,
    houseCompassScore: 0,
    unlocked: false,
  },

  sound: {
    noiseCityDone: false,
    noiseCityScore: 0,
    bandQuestionsDone: false,
    bandScore: 0,
    unlocked: false,
  },

  heat: {
    sortingDone: false,
    sortingScore: 0,
    iceRaceDone: false,
    iceRaceScore: 0,
    unlocked: false,
  },

  arena: {
    completed: false,
    score: 0,
    firstTryCorrectIds: [],
    answeredCorrectIds: [],
    missedIds: [],
  },

  teacherSettings: {
    timerEnabled: false,
    timerSeconds: 20,
    presentationMode: false,
    enabledMissions: {
      mindmap: true,
      light: true,
      sound: true,
      heat: true,
      arena: true,
    },
  },

  history: [],
};

export function loadProgress(): AppProgress {
  if (typeof window === 'undefined') return DEFAULT_PROGRESS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<AppProgress>;
    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      mindmap: { ...DEFAULT_PROGRESS.mindmap, ...(parsed.mindmap || {}) },
      light: { ...DEFAULT_PROGRESS.light, ...(parsed.light || {}) },
      sound: { ...DEFAULT_PROGRESS.sound, ...(parsed.sound || {}) },
      heat: { ...DEFAULT_PROGRESS.heat, ...(parsed.heat || {}) },
      arena: { ...DEFAULT_PROGRESS.arena, ...(parsed.arena || {}) },
      teacherSettings: {
        ...DEFAULT_PROGRESS.teacherSettings,
        ...(parsed.teacherSettings || {}),
        enabledMissions: {
          ...DEFAULT_PROGRESS.teacherSettings.enabledMissions,
          ...(parsed.teacherSettings?.enabledMissions || {}),
        },
      },
      history: Array.isArray(parsed.history) ? parsed.history : [],
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(progress: AppProgress) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // ignore quota errors
  }
}

export function getTotalScore(progress: AppProgress): {
  total: number;
  max: number;
  missionsCompleted: number;
  totalMissions: number;
  crystalsCount: number;
} {
  const mindMapScore = progress.mindmap.score;
  const lightScore =
    progress.light.sortingScore +
    progress.light.shadowStageScore +
    progress.light.houseCompassScore;
  const soundScore = progress.sound.noiseCityScore + progress.sound.bandScore;
  const heatScore = progress.heat.sortingScore + progress.heat.iceRaceScore;
  const arenaScore = progress.arena.score;

  // Max scores: MindMap 20 + Light 40 + Sound 30 + Heat 30 + Arena 120 = 240
  const total = mindMapScore + lightScore + soundScore + heatScore + arenaScore;
  const max = 240;

  let missionsCompleted = 0;
  if (progress.mindmap.dragQuizDone) missionsCompleted += 1;
  if (progress.light.unlocked) missionsCompleted += 1;
  if (progress.sound.unlocked) missionsCompleted += 1;
  if (progress.heat.unlocked) missionsCompleted += 1;
  if (progress.arena.completed) missionsCompleted += 1;

  const crystalsCount =
    (progress.light.unlocked ? 1 : 0) +
    (progress.sound.unlocked ? 1 : 0) +
    (progress.heat.unlocked ? 1 : 0);

  return { total, max, missionsCompleted, totalMissions: 5, crystalsCount };
}

export function getRankInfo(percent: number): {
  title: string;
  description: string;
} {
  if (percent >= 90) {
    return {
      title: 'Nhà khoa học nhí xuất sắc',
      description: 'Em nắm vững toàn bộ kiến thức về Ánh sáng, Âm thanh và Nhiệt và vận dụng cực kỳ nhanh nhạy!',
    };
  }
  if (percent >= 70) {
    return {
      title: 'Nhà khoa học nhí tài năng',
      description: 'Em hiểu bài rất tốt và đã hoàn thành xuất sắc nhiều thử thách khoa học thú vị!',
    };
  }
  if (percent >= 50) {
    return {
      title: 'Nhà khoa học nhí triển vọng',
      description: 'Em đã nắm được nhiều kiến thức cốt lõi. Hãy ôn lại một chút ở Sơ đồ tư duy để bứt phá nhé!',
    };
  }
  return {
    title: 'Nhà khoa học nhí chăm chỉ – Hãy tiếp tục khám phá!',
    description: 'Mỗi lần thử nghiệm là một bước tiến mới. Em hãy khám phá lại các thí nghiệm để tích lũy thêm ngôi sao nhé!',
  };
}
