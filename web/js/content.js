// All player-facing game content. Edit freely: nothing here contains logic.
// Players' saves refer to fortunes by array index, so append new ones at the end.

/** Fortune sticks. `rank` is one of: Thượng thượng, Thượng, Trung, Hạ. */
export const FORTUNES = [
  {
    rank: 'Thượng thượng',
    title: 'Mở hàng đại cát',
    poem: 'Sáng ra gặp việc hanh thông,\nchiều về nhẹ gánh, trong lòng nở hoa.',
    advice: 'Hợp: bắt đầu việc mới. Kỵ: khoe quá sớm.',
  },
  {
    rank: 'Thượng thượng',
    title: 'Lộc đến bất ngờ',
    poem: 'Chuyện treo mấy bữa tự nhiên gỡ,\nniềm vui gõ cửa chẳng hẹn giờ.',
    advice: 'Hợp: nói lời cảm ơn. Kỵ: chủ quan.',
  },
  {
    rank: 'Thượng thượng',
    title: 'Buôn may bán đắt',
    poem: 'Người hỏi vừa dứt, người mua tới,\ntiếng cười rộn rã suốt cả ngày.',
    advice: 'Hợp: chào hàng. Kỵ: hứa quá sức mình.',
  },
  {
    rank: 'Thượng thượng',
    title: 'Quý nhân phù trợ',
    poem: 'Đang lúc bối rối chưa biết tính,\ncó người đưa tay chỉ lối đi.',
    advice: 'Hợp: mời người ta ly nước. Kỵ: ngại hỏi.',
  },
  {
    rank: 'Thượng',
    title: 'Đầu xuôi đuôi lọt',
    poem: 'Bước đầu suôn sẻ như ý muốn,\nviệc sau theo đó cũng nhẹ nhàng.',
    advice: 'Hợp: làm việc khó trước. Kỵ: bỏ giữa chừng.',
  },
  {
    rank: 'Thượng',
    title: 'Cầu được ước thấy',
    poem: 'Điều mong bấy lâu nay hé cửa,\nchỉ cần bạn chịu bước thêm chân.',
    advice: 'Hợp: mạnh dạn ngỏ lời. Kỵ: chần chừ mãi.',
  },
  {
    rank: 'Thượng',
    title: 'Thuận buồm xuôi gió',
    poem: 'Đường đi thông thoáng, người vui vẻ,\nviệc gì cũng gọn, chẳng lòng vòng.',
    advice: 'Hợp: đi xa, gặp gỡ. Kỵ: ôm đồm quá nhiều.',
  },
  {
    rank: 'Thượng',
    title: 'Tiền vào như nước',
    poem: 'Ví nhà hôm nay nghe rủng rỉnh,\nbao nhiêu lo lắng nhẹ như mây.',
    advice: 'Hợp: để dành một ít. Kỵ: mua sắm lúc nửa đêm.',
  },
  {
    rank: 'Thượng',
    title: 'Gia đạo yên vui',
    poem: 'Cơm nhà nóng hổi, người đông đủ,\nmột câu hỏi han ấm cả chiều.',
    advice: 'Hợp: gọi về nhà. Kỵ: mang bực dọc vào cửa.',
  },
  {
    rank: 'Trung',
    title: 'Có công mài sắt',
    poem: 'Việc khó chẳng tự nhiên mà dễ,\nbền lòng làm mãi sẽ thành thôi.',
    advice: 'Hợp: làm từng bước. Kỵ: nóng vội.',
  },
  {
    rank: 'Trung',
    title: 'Nói ra nhẹ lòng',
    poem: 'Chuyện rối giữ riêng càng thêm rối,\nkể người tin cậy, gỡ được ngay.',
    advice: 'Hợp: tâm sự. Kỵ: ôm một mình.',
  },
  {
    rank: 'Trung',
    title: 'Tích tiểu thành đại',
    poem: 'Núi cao leo mãi rồi cũng tới,\nviệc to chia nhỏ, đỡ ngại ngần.',
    advice: 'Hợp: lên danh sách. Kỵ: để dồn đến phút chót.',
  },
  {
    rank: 'Trung',
    title: 'Nước chảy đá mòn',
    poem: 'Hôm nay chưa thấy gì khởi sắc,\nchăm chỉ đều tay, lộc tới sau.',
    advice: 'Hợp: học thêm một điều. Kỵ: bỏ cuộc.',
  },
  {
    rank: 'Trung',
    title: 'Nghỉ tay một chút',
    poem: 'Ngồi lâu vận đỏ cũng tê chân,\nđứng dậy uống nước, mắt nhìn xa.',
    advice: 'Hợp: đi bộ vài phút. Kỵ: thức khuya.',
  },
  {
    rank: 'Trung',
    title: 'Cẩn tắc vô ưu',
    poem: 'Vội vàng dễ để quên chìa khoá,\nxem lại một lượt, đỡ quay về.',
    advice: 'Hợp: kiểm tra kỹ. Kỵ: vừa đi vừa vội.',
  },
  {
    rank: 'Trung',
    title: 'Lộc nhỏ mỗi ngày',
    poem: 'Không trúng số cũng không lỗ vốn,\nbữa trưa có người mời là vui.',
    advice: 'Hợp: chia sẻ niềm vui. Kỵ: so bì.',
  },
  {
    rank: 'Trung',
    title: 'Phòng xa đỡ lo',
    poem: 'Trời quang mây tạnh chưa chắc mãi,\nmang sẵn áo mưa, dạ mới an.',
    advice: 'Hợp: dự trù trước. Kỵ: nước tới chân mới nhảy.',
  },
  {
    rank: 'Trung',
    title: 'Chậm mà chắc',
    poem: 'Gấp quá dễ nhầm đường lạc ngõ,\nthở một hơi rồi hãy quyết liền.',
    advice: 'Hợp: đọc kỹ trước khi ký. Kỵ: quyết khi đang giận.',
  },
  {
    rank: 'Trung',
    title: 'Hỏi lại cho tường',
    poem: 'Một câu nghe được, ba cách hiểu,\nxác nhận sớm đỡ giận nhau hoài.',
    advice: 'Hợp: nói rõ ràng. Kỵ: đoán ý người khác.',
  },
  {
    rank: 'Trung',
    title: 'Chờ đúng thời',
    poem: 'Ý hay nói ra chưa ai gật,\ngiữ đó, mai này sẽ có người.',
    advice: 'Hợp: chuẩn bị thêm. Kỵ: giận dỗi.',
  },
  {
    rank: 'Trung',
    title: 'Mỗi nhà mỗi cảnh',
    poem: 'Thấy người ta vậy đừng vội tủi,\nhoa nhà ai nấy nở đúng mùa.',
    advice: 'Hợp: lo vườn mình. Kỵ: ganh đua.',
  },
  {
    rank: 'Hạ',
    title: 'Chớ vội xuống tiền',
    poem: 'Món hời trước mắt nhìn lóa mắt,\nđể mai tính lại cũng chưa muộn.',
    advice: 'Hợp: xem lại ví. Kỵ: chốt đơn hấp tấp.',
  },
  {
    rank: 'Hạ',
    title: 'Lời qua tiếng lại',
    poem: 'Một câu lỡ miệng thành to chuyện,\nnhịn một chút thôi, gió lặng ngay.',
    advice: 'Hợp: lắng nghe. Kỵ: cãi cho thắng.',
  },
  {
    rank: 'Hạ',
    title: 'Mưa rào bất chợt',
    poem: 'Kế hoạch đang hay thì trục trặc,\nchuẩn bị đường lui để phòng thân.',
    advice: 'Hợp: có phương án hai. Kỵ: được ăn cả ngã về không.',
  },
  {
    rank: 'Hạ',
    title: 'Chuông reo đừng hoảng',
    poem: 'Tin nhắn vừa tới, tim hụt nhịp,\nbình tĩnh, chưa chắc đã chuyện buồn.',
    advice: 'Hợp: trả lời từ tốn. Kỵ: nghĩ xa xôi.',
  },
  {
    rank: 'Hạ',
    title: 'Đãng trí một hôm',
    poem: 'Tìm kính cả buổi quanh nhà cửa,\nhoá ra kính vẫn ở trên đầu.',
    advice: 'Hợp: ghi ra giấy. Kỵ: làm hai việc một lúc.',
  },
  {
    rank: 'Hạ',
    title: 'Hẹn lại ngày lành',
    poem: 'Hôm nay vận khí hơi chập choạng,\nviệc lớn dời mai, việc nhỏ làm.',
    advice: 'Hợp: dọn dẹp nhà cửa. Kỵ: quyết chuyện lớn.',
  },
  {
    rank: 'Thượng',
    title: 'Cố nhân tái ngộ',
    poem: 'Người cũ bỗng dưng lên tiếng hỏi,\nchuyện xưa nhắc lại, thấy vui vui.',
    advice: 'Hợp: hẹn cà phê. Kỵ: khơi giận cũ.',
  },
  {
    rank: 'Thượng',
    title: 'Sáng dạ khai tâm',
    poem: 'Đang tắm bỗng dưng đầu sáng rực,\nlau khô nhớ chép lại liền tay.',
    advice: 'Hợp: thử điều mới. Kỵ: để ý hay trôi mất.',
  },
  {
    rank: 'Trung',
    title: 'Cho đi còn mãi',
    poem: 'Cái hay đừng giữ riêng mình biết,\nchỉ người thêm chút, phước nhân đôi.',
    advice: 'Hợp: giúp một tay. Kỵ: kể công.',
  },
  {
    rank: 'Thượng thượng',
    title: 'Một giấc bình yên',
    poem: 'Đêm ngủ thật ngon không mộng mị,\nmở mắt ra trời đã sáng trong.',
    advice: 'Hợp: ngủ sớm. Kỵ: ôm điện thoại đến khuya.',
  },
  {
    rank: 'Trung',
    title: 'Giữ lửa trong lòng',
    poem: 'Việc nhiều việc ít rồi cũng hết,\ngiữ được nụ cười là giữ xuân.',
    advice: 'Hợp: dành giờ cho mình. Kỵ: ôm việc về nhà.',
  },
];

/** What each deity says when clicked. */
export const QUOTES = {
  thanTai: [
    'Làm ăn chân thật, lộc ắt bền lâu.',
    'Có đồng ra đồng vào, nhớ để dành nghe.',
    'Cục vàng này ta cầm cho vui, con cứ siêng là có.',
    'Siêng làm thì ta mới độ được.',
  ],
  ongDia: [
    'Hà hà, cà phê đâu con?',
    'Đất lành thì chim đậu.',
    'Nóng quá thì quạt, đừng để nóng trong lòng.',
    'Cười một cái, lo bớt một nửa.',
  ],
};

/** Floating texts shown in turn while striking the wooden fish. */
export const MO_TEXTS = ['−1 muộn phiền', '+1 công đức', 'cốc', '−1 âu lo', '+1 an yên'];

/** Shop items. Saves refer to them by `id`. A price of 0 means owned from the start. */
export const SHOP = [
  { id: 'bg-night', slot: 'bg', name: 'Đêm trăng', price: 0, value: 'night' },
  { id: 'bg-wood', slot: 'bg', name: 'Vách gỗ', price: 60, value: 'wood' },
  { id: 'bg-tet', slot: 'bg', name: 'Nền Tết', price: 150, value: 'tet' },
  { id: 'sm-white', slot: 'smoke', name: 'Khói trắng', price: 0, value: '#F5F3E8' },
  { id: 'sm-gold', slot: 'smoke', name: 'Khói vàng', price: 80, value: '#FFE38A' },
  { id: 'sm-jade', slot: 'smoke', name: 'Khói ngọc', price: 80, value: '#B8D9BB' },
  {
    id: 'fl-orange',
    slot: 'flame',
    name: 'Lửa cam',
    price: 0,
    value: ['#F17B58', '#F4C553', '#FFF4BD'],
  },
  {
    id: 'fl-jade',
    slot: 'flame',
    name: 'Lửa ngọc',
    price: 100,
    value: ['#32685A', '#76B99A', '#F5F3E8'],
  },
  { id: 'lantern', slot: 'lantern', name: 'Đôi đèn lồng', price: 200, value: true },
];
