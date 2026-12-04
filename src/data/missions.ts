import { MissionConfig, MissionId } from "../types/game";

export const DAD_PORTRAIT_IMAGE =
  "/src/assets/images/dad_3d_portrait_1796381614867.jpg";

export const TREASURE_CHEST_IMAGE =
  "/src/assets/images/treasure_chest_party_1796380170749.jpg";

export const MISSIONS: Record<MissionId, MissionConfig> = {
  1: {
    id: 1,
    title: "Thám tử hóa đơn",
    shortTitle: "Thám tử hóa đơn",
    subtitle: "Điều tra giá từng loại thực phẩm từ hai hóa đơn bị xáo trộn",
    storyIntro:
      "Bố vừa đi chợ chuẩn bị bữa tiệc nhưng hai hóa đơn bị nhòe mất bảng đơn giá. Con hãy giúp Bố nhặt manh mối, chọn ẩn và lập hệ phương trình nhé!",
    learningGoals: [
      "Nhận diện hai đại lượng chưa biết trong bài toán thực tiễn",
      "Lựa chọn và đặt ẩn x, y kèm đơn vị phù hợp",
      "Thiết lập hệ phương trình bậc nhất hai ẩn từ hóa đơn",
    ],
    problemContextForAI:
      "Hóa đơn 1: 2 kg thịt gà + 3 kg rau củ = 210 nghìn đồng. Hóa đơn 2: 3 kg thịt gà + 2 kg rau củ = 240 nghìn đồng. Đặt x là giá 1 kg thịt gà (nghìn đồng), y là giá 1 kg rau củ (nghìn đồng). Học sinh cần nhặt manh mối, chọn ẩn và lập hệ phương trình (sau đó có thể giải tiếp).",
    backgroundImage: "/src/assets/images/bg_mission1_kitchen_1796380169360.jpg",
    accentColor: "#3D83D5",
    maxXp: 120,
    badge: {
      id: "investigator",
      name: "Nhà điều tra",
      title: "Huy hiệu Nhà điều tra",
      description: "Phân tích sắc bén hai hóa đơn và thiết lập đúng hệ phương trình.",
      color: "#3D83D5",
      accentColor: "#DCEBFF",
    },
    hints: [
      {
        level: 1,
        label: "Gợi ý nhẹ",
        text: "Con nhìn vào phần bị dấu hỏi trên cả hai hóa đơn: ta đã biết số kilôgam nhưng chưa biết giá tiền của 1 kg mỗi loại.",
      },
      {
        level: 2,
        label: "Gợi ý định hướng",
        text: "Mỗi hóa đơn cho ta một phương trình theo quy tắc: (Số kg gà × giá 1 kg gà) + (Số kg rau × giá 1 kg rau) = Tổng tiền.",
      },
      {
        level: 3,
        label: "Gợi ý cụ thể",
        text: "Nếu gọi x là giá 1 kg thịt gà (nghìn đồng) và y là giá 1 kg rau củ (nghìn đồng), thì 2 kg gà và 3 kg rau củ viết thành 2x + 3y = 210.",
      },
      {
        level: 4,
        label: "Hướng dẫn chi tiết",
        text: "Từ Hóa đơn 1 ta được 2x + 3y = 210. Tương tự với Hóa đơn 2 có 3 kg thịt gà và 2 kg rau củ hết 240 nghìn đồng, con ghép các thẻ hệ số tương ứng vào phương trình thứ hai nhé!",
      },
    ],
    solutionSteps: [
      "Gọi x (nghìn đồng) là giá 1 kg thịt gà, y (nghìn đồng) là giá 1 kg rau củ (x > 0, y > 0).",
      "Theo Hóa đơn 1 (2 kg thịt gà, 3 kg rau củ hết 210 nghìn đồng): 2x + 3y = 210.",
      "Theo Hóa đơn 2 (3 kg thịt gà, 2 kg rau củ hết 240 nghìn đồng): 3x + 2y = 240.",
      "Giải hệ: Cộng hai phương trình được 5x + 5y = 450 ⇒ x + y = 90 ⇒ 2x + 2y = 180. Trừ từ phương trình (1) được y = 30, suy ra x = 60.",
      "Kết luận: Giá 1 kg thịt gà là 60.000đ, giá 1 kg rau củ là 30.000đ.",
    ],
  },
  2: {
    id: 2,
    title: "Giải cứu quầy thanh toán",
    shortTitle: "Quầy thanh toán",
    subtitle: "Khôi phục dữ liệu bị xáo trộn và giải hệ tìm đơn giá cá, thịt lợn",
    storyIntro:
      "Máy tính tiền siêu thị gặp trục trặc khiến dữ kiện các hóa đơn văng lung tung! Con hãy ghép lại dữ liệu và giải hệ phương trình để khôi phục máy nhé.",
    learningGoals: [
      "Sắp xếp dữ kiện thành hai phương trình bậc nhất hai ẩn",
      "Vận dụng phương pháp thế hoặc cộng đại số để giải hệ",
      "Kiểm tra nghiệm thỏa mãn thực tế",
    ],
    problemContextForAI:
      "Cửa hàng có 2 hóa đơn: Hóa đơn A gồm 2 kg cá và 1 kg thịt lợn giá 190 nghìn đồng; Hóa đơn B gồm 1 kg cá và 2 kg thịt lợn giá 230 nghìn đồng. Gọi x là giá 1 kg cá (nghìn đồng), y là giá 1 kg thịt lợn (nghìn đồng). Cần lập hệ và giải tìm x, y.",
    backgroundImage: "/src/assets/images/bg_mission2_cashier_1796380170102.jpg",
    accentColor: "#25A57A",
    maxXp: 150,
    badge: {
      id: "mechanic",
      name: "Người sửa máy",
      title: "Huy hiệu Người sửa máy",
      description: "Khôi phục thành công máy tính tiền và giải chính xác hệ phương trình.",
      color: "#25A57A",
      accentColor: "#BCE9D9",
    },
    hints: [
      {
        level: 1,
        label: "Gợi ý nhẹ",
        text: "Con kiểm tra kỹ tên món hàng trên từng thẻ dữ kiện: cá đi với ẩn x, thịt lợn đi với ẩn y nhé.",
      },
      {
        level: 2,
        label: "Gợi ý định hướng",
        text: "Khi đã có 2x + y = 190 và x + 2y = 230, để khử x theo phương pháp cộng đại số, ta có thể nhân phương trình thứ hai với 2.",
      },
      {
        level: 3,
        label: "Gợi ý cụ thể",
        text: "Nhân (x + 2y = 230) với 2 ta được 2x + 4y = 460. Lấy phương trình này trừ đi (2x + y = 190) sẽ triệt tiêu 2x và còn 3y = 270.",
      },
      {
        level: 4,
        label: "Hướng dẫn chi tiết",
        text: "Từ 3y = 270 ta tìm được y, sau đó thay lại vào phương trình 2x + y = 190 để tính giá 1 kg cá (x).",
      },
    ],
    solutionSteps: [
      "Gọi x (nghìn đồng) là giá 1 kg cá, y (nghìn đồng) là giá 1 kg thịt lợn (x > 0, y > 0).",
      "Lập hệ phương trình: 2x + y = 190 (1) và x + 2y = 230 (2).",
      "Nhân phương trình (2) với 2: 2x + 4y = 460 (2').",
      "Lấy (2') trừ (1): (2x + 4y) - (2x + y) = 460 - 190 ⇒ 3y = 270 ⇒ y = 90.",
      "Thay y = 90 vào (1): 2x + 90 = 190 ⇒ 2x = 100 ⇒ x = 50.",
      "Kết luận: Cá 50.000đ/kg, thịt lợn 90.000đ/kg.",
    ],
  },
  3: {
    id: 3,
    title: "Phòng điều tra lỗi sai",
    shortTitle: "Điều tra lỗi sai",
    subtitle: "Soi kính lúp vào sổ ghi chép của Bố để tìm bước biến đổi sai",
    storyIntro:
      "Bố xem lại sổ nháp thì thấy đáp số không khớp với hóa đơn. Hình như có một bước tính toán bị nhầm lẫn. Con kiểm định lại từng dòng giúp Bố nhé!",
    learningGoals: [
      "Đọc hiểu và phân tích các bước biến đổi đại số",
      "Phát hiện lỗi sai trong phép chia/tính toán",
      "Sửa lại lời giải và đối chiếu nghiệm vào hệ ban đầu",
    ],
    problemContextForAI:
      "Hệ phương trình: 2x + y = 190 và x + 2y = 230. Lời giải mẫu có 4 bước: Bước 1: Nhân PT2 với 2 được 2x + 4y = 460. Bước 2: Trừ PT1 để khử x. Bước 3: Thu được 3y = 270. Bước 4: Tính 270 : 3 = 80 (bước này sai phép tính vì 270 : 3 = 90).",
    backgroundImage: "/src/assets/images/bg_mission3_study_1796380170629.jpg",
    accentColor: "#7C5CE6",
    maxXp: 150,
    badge: {
      id: "inspector",
      name: "Chuyên gia kiểm định",
      title: "Huy hiệu Chuyên gia kiểm định",
      description: "Phát hiện chính xác lỗi sai phép tính và kiểm chứng lại hệ phương trình.",
      color: "#7C5CE6",
      accentColor: "#EDE8FF",
    },
    hints: [
      {
        level: 1,
        label: "Gợi ý nhẹ",
        text: "Con kiểm tra từng bước từ trên xuống dưới nhé. Chú ý kỹ cả bước biến đổi lẫn phép tính chia ở cuối trang.",
      },
      {
        level: 2,
        label: "Gợi ý định hướng",
        text: "Phép nhân 2·(x + 2y = 230) và phép trừ 460 - 190 đều cho ra 3y = 270 đúng rồi. Vậy còn bước cuối thì sao?",
      },
      {
        level: 3,
        label: "Gợi ý cụ thể",
        text: "Con thử nhẩm lại phép chia 270 : 3 xem kết quả có phải 80 không, hay là một số khác?",
      },
      {
        level: 4,
        label: "Hướng dẫn chi tiết",
        text: "Bước 4 bị sai phép tính: 270 : 3 = 90 chứ không phải 80. Sau khi sửa y = 90, con thay vào 2x + y = 190 để kiểm chứng x và đối chiếu với cả hai phương trình.",
      },
    ],
    solutionSteps: [
      "Bước 1 (2x + 4y = 460): Đúng vì nhân cả hai vế của x + 2y = 230 với 2.",
      "Bước 2 (Trừ vế theo vế): Đúng.",
      "Bước 3 (3y = 270): Đúng vì 4y - y = 3y và 460 - 190 = 270.",
      "Bước 4 (270 : 3 = 80): SAI PHÉP TÍNH. Kết quả đúng phải là y = 270 : 3 = 90.",
      "Kiểm chứng: Với y = 90 ⇒ 2x + 90 = 190 ⇒ x = 50. Thử lại: 50 + 2·90 = 230 (đúng).",
    ],
  },
  4: {
    id: 4,
    title: "Chuyên gia ngân sách",
    shortTitle: "Chuyên gia ngân sách",
    subtitle: "Cân đối giỏ hàng 4 kg cá và thịt lợn vừa khít ngân sách 300.000đ",
    storyIntro:
      "Bố có đúng 300.000đ trong ví và cần mua tổng cộng 4 kg cá (50.000đ/kg) và thịt lợn (90.000đ/kg). Con hãy lập điều kiện và cân chỉnh giỏ hàng nhé!",
    learningGoals: [
      "Biểu diễn điều kiện tổng khối lượng và tổng chi phí bằng hệ phương trình",
      "Điều chỉnh số lượng thực phẩm theo bước 0,5 kg",
      "Hiểu ý nghĩa thực tế của nghiệm thập phân (1,5 kg và 2,5 kg)",
    ],
    problemContextForAI:
      "Giá cá: 50 nghìn/kg, giá thịt lợn: 90 nghìn/kg. Cần mua tổng 4 kg thực phẩm, ngân sách 300 nghìn đồng. Gọi x là số kg cá, y là số kg thịt lợn. Điều kiện: x + y = 4 và 50x + 90y = 300 (hoặc <= 300). Nghiệm vừa khít ngân sách là x = 1,5 kg cá và y = 2,5 kg thịt lợn.",
    backgroundImage: "/src/assets/images/bg_mission4_market_1796380171317.jpg",
    accentColor: "#E8873E",
    maxXp: 160,
    badge: {
      id: "finance",
      name: "Quản lý tài chính",
      title: "Huy hiệu Quản lý tài chính",
      description: "Cân đối hoàn hảo khối lượng thực phẩm và ngân sách bữa tiệc gia đình.",
      color: "#E8873E",
      accentColor: "#FFE9D6",
    },
    hints: [
      {
        level: 1,
        label: "Gợi ý nhẹ",
        text: "Con có hai ràng buộc phải đáp ứng cùng lúc: tổng số kilôgam bằng 4 và tổng số tiền bằng (hoặc không vượt quá) 300 nghìn đồng.",
      },
      {
        level: 2,
        label: "Gợi ý định hướng",
        text: "Nếu mua x kg cá (50 nghìn/kg) và y kg thịt lợn (90 nghìn/kg), thì tổng tiền là 50x + 90y (nghìn đồng).",
      },
      {
        level: 3,
        label: "Gợi ý cụ thể",
        text: "Từ x + y = 4 suy ra x = 4 - y. Thay vào 50x + 90y = 300 ta có 50(4 - y) + 90y = 300, tức 200 + 40y = 300.",
      },
      {
        level: 4,
        label: "Hướng dẫn chi tiết",
        text: "Giải 40y = 100 ta được y = 2,5 kg thịt lợn, từ đó x = 4 - 2,5 = 1,5 kg cá. Con dùng nút + / - trên cân để chỉnh đúng 1,5 kg cá và 2,5 kg thịt lợn nhé!",
      },
    ],
    solutionSteps: [
      "Gọi x (kg) là khối lượng cá, y (kg) là khối lượng thịt lợn cần mua (x > 0, y > 0).",
      "Điều kiện tổng khối lượng: x + y = 4.",
      "Điều kiện dùng hết ngân sách 300.000đ: 50x + 90y = 300.",
      "Thế x = 4 - y vào phương trình chi phí: 50(4 - y) + 90y = 300 ⇒ 40y = 100 ⇒ y = 2,5.",
      "Suy ra x = 4 - 2,5 = 1,5. Kiểm tra: 1,5·50.000 + 2,5·90.000 = 75.000 + 225.000 = 300.000đ.",
    ],
  },
  5: {
    id: 5,
    title: "Bữa tiệc bất ngờ",
    shortTitle: "Bữa tiệc bất ngờ",
    subtitle: "Vượt qua 3 chặng giải mã để mở chiếc hộp bí mật của bữa tiệc",
    storyIntro:
      "Mọi món ăn đã sẵn sàng! Chỉ còn chiếc hộp bí mật chứa lời chúc gia đình đang khóa. Con hãy hoàn thành 3 chặng giải mã để tìm mật mã mở khóa nhé!",
    learningGoals: [
      "Tổng hợp toàn bộ quy trình: Chọn ẩn → Lập hệ → Giải hệ → Kiểm chứng",
      "Giải hệ phương trình bậc nhất hai ẩn đối xứng",
      "Vận dụng nghiệm toán học để giải mã chiếc hộp bí mật",
    ],
    problemContextForAI:
      "Cửa hàng bán: 2 phần bánh + 3 chai nước = 390 nghìn đồng; 3 phần bánh + 2 chai nước = 410 nghìn đồng. Gọi x là giá 1 phần bánh (nghìn đồng), y là giá 1 chai nước (nghìn đồng). Gồm 3 chặng: Chọn ẩn -> Lập và giải hệ -> Nhập mã mở khóa từ (x, y).",
    backgroundImage: "/src/assets/images/bg_mission5_party_1796380171599.jpg",
    accentColor: "#D84D7E",
    maxXp: 220,
    badge: {
      id: "conqueror",
      name: "Nhà chinh phục",
      title: "Huy hiệu Nhà chinh phục",
      description: "Giải mã thành công chiếc hộp bí mật và hoàn tất bữa tiệc gia đình!",
      color: "#D84D7E",
      accentColor: "#FFE4EE",
    },
    hints: [
      {
        level: 1,
        label: "Gợi ý nhẹ",
        text: "Ở Chặng 1, con đọc kỹ quy ước đơn vị tính của x và y (tính theo nghìn đồng) cho 1 phần bánh và 1 chai nước nhé.",
      },
      {
        level: 2,
        label: "Gợi ý định hướng",
        text: "Với hệ 2x + 3y = 390 và 3x + 2y = 410, mẹo giải rất hay là cộng hai phương trình lại để tìm ra x + y trước!",
      },
      {
        level: 3,
        label: "Gợi ý cụ thể",
        text: "Cộng hai phương trình: 5x + 5y = 800 ⇒ x + y = 160 ⇒ 2x + 2y = 320. Lấy 2x + 3y = 390 trừ đi 2x + 2y = 320 sẽ ra ngay y.",
      },
      {
        level: 4,
        label: "Hướng dẫn chi tiết",
        text: "Tìm được y = 70 (nghìn đồng) và x = 160 - 70 = 90 (nghìn đồng). Sau đó nhìn quy tắc ghép 4 chữ số trên ổ khóa ở Chặng 3 để mở hộp!",
      },
    ],
    solutionSteps: [
      "Chặng 1: x (nghìn đồng) là giá 1 phần bánh, y (nghìn đồng) là giá 1 chai nước (x > 0, y > 0).",
      "Chặng 2: Hệ phương trình gồm 2x + 3y = 390 và 3x + 2y = 410.",
      "Cộng vế theo vế: 5x + 5y = 800 ⇒ x + y = 160 ⇒ 2x + 2y = 320.",
      "Trừ phương trình (1) cho 2x + 2y = 320 ⇒ y = 70, suy ra x = 90.",
      "Chặng 3: Ghép hai chữ số của x (90) và y (70) theo đúng quy tắc ổ khóa để mở chiếc hộp bí mật.",
    ],
  },
};

export const MISSION_ORDER: MissionId[] = [1, 2, 3, 4, 5];
