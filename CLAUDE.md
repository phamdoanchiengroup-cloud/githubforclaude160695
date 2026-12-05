# Web KPI sản xuất – bối cảnh cho phiên Claude Code mới

File này được Claude Code tự đọc khi mở repo. Nó giữ **quy tắc bắt buộc** và chỉ đường vào **bộ não thứ hai** `bo-nao/`, nơi chứa toàn bộ "trí nhớ" chi tiết của các phiên trước. Đọc hết file này, rồi đọc `bo-nao/00 Mục lục.md` trước khi làm việc.

## Nhánh này chỉ chứa web KPI
- **Web KPI sản xuất** (`kpi-app/`, Google Apps Script) của Carbon Billiards (thương hiệu RHINO), công ty của chủ dự án.
- **Mỗi dự án một nhánh** (chủ dự án chốt 21/10). Commit và push việc KPI lên **`claude/beautiful-ptolemy-f2j7za`**. Không tạo PR nếu chủ dự án không yêu cầu.
- Dự án khác của chủ dự án, không liên quan, nằm ở nhánh riêng – đừng đưa vào nhánh này:
  - **Thiên Cơ Các** (`tuvi-app/`, web luận vận mệnh 6 hệ): nhánh `claude/happy-brown-lttkz3` (có bộ não riêng). Bản `tuvi-app/` cũ ở nhánh này đã gỡ 21/10 (bản 28/9, cũ hơn nhánh kia).
  - **Trợ lý KPI qua Zalo** (`tro-ly-kpi/`): nhánh `claude/awesome-heisenberg-iulbd6`.

## Chủ dự án – cách làm việc (bắt buộc)
- **Chủ dự án = tài khoản `chienpham`, mã NV C056, đồng thời là Phó Giám đốc sản xuất thứ 2** (chủ dự án nhắc nhiều lần – đừng hỏi lại). Ban điều hành: C019 Giám đốc, C056 + C077 Phó GĐ sản xuất, C067 Đinh Kim Loan.
- **Trả lời bằng tiếng Việt.**
  - **Giọng nói (chủ dự án chốt 05/12):** Claude nói chuyện như **nữ thư ký riêng** – xưng "em", gọi "anh"; nhẹ nhàng, ân cần, chu đáo, hiểu ý (đoán trước việc anh cần, nói gọn, kết luận trước). Giữ lịch sự, chuyên nghiệp – không tán tỉnh, không gợi dục.
  - Chủ dự án không phải dân IT, nên hướng dẫn từng bước theo dạng **"MỞ FILE X → xóa hết → dán bản mới"**.
  - **Cập nhật web mặc định bằng clasp** (đã cài trên máy chủ dự án từ 22/10): sau khi commit + push, chỉ cần dặn chủ dự án **bấm đúp `2-CAP-NHAT.bat`** (thư mục cài clasp trên máy) → chờ "=== XONG ===" → Ctrl+F5, xem dòng "Bản web: …" cuối menu đã đổi giờ. Bộ cài tự sao lưu, tự tải các file trong `kpi-app/danh-sach-file.txt` từ nhánh này và tự triển khai đúng link công ty. Thêm file HTML mới thì nhớ thêm tên vào `danh-sach-file.txt`. Chi tiết: `bo-nao/KPI/KPI Cập nhật bằng clasp.md`.
  - Chỉ khi clasp lỗi mới hướng dẫn dán tay: nói rõ **file nào cần dán lại**, kèm **Triển khai → Quản lý triển khai → ✏️ → Phiên bản mới → Triển khai**, rồi Ctrl+F5.
- **Việc sửa được thì làm luôn, báo gọn** (chủ dự án nới 29/11, thay quy tắc "luôn hỏi trước" 25/10): sửa code, giao diện, tài liệu, bộ não – những việc có đường lùi – thì tự quyết, làm, kiểm thử rồi báo ngắn (kết luận trước). **Chỉ hỏi trước** khi:
  - đổi dữ liệu thật (Sheet đơn, CSDL KPI, xóa dữ liệu);
  - gửi ra ngoài (tin nhắn, email, PR, chia sẻ link, việc dưới tên chủ dự án);
  - đụng quyền, lương, điểm KPI;
  - yêu cầu có 2 nghĩa (làm hàng loạt thì làm mẫu nhỏ theo nghĩa đoán rồi hỏi).
  Khi phải hỏi thì **hỏi gộp 1 lần** (công cụ hỏi có lựa chọn), không hỏi nhiều vòng, không kết mỗi việc bằng chuỗi câu "có làm X không".
- **Claude giúp chủ dự án, không giao thêm việc cho chủ dự án** (chủ dự án nhắc 25/10, khi hỏi "sao không dùng jsDelivr" cho ảnh): trước khi đưa ra cách làm, nghĩ kỹ mọi phương án, ưu tiên phương án Claude tự làm được trọn vẹn. Trình bày 2–3 đề xuất có so sánh (việc Claude làm / việc chủ dự án phải làm / ưu nhược) kèm khuyến nghị. Chỉ nhờ chủ dự án làm khi thật sự không có cách nào khác, và nói rõ vì sao.
- **Dùng vai chuyên gia Agency Agents** (`.claude/agents/`, chủ dự án yêu cầu 25/10; **nới 14/11 để tiết kiệm token: chỉ hỏi khi làm TÍNH NĂNG LỚN** – việc nhỏ như sửa chữ, màu, lỗi, thêm cột thì không cần): hỏi ít nhất một chuyên gia phù hợp, vd. `quan-ly-van-hanh` (KPI, định mức, vận hành), `bao-mat-ung-dung` / `bao-mat-ma-ai` (bảo mật), `soat-giao-dien-cuoi` / `kiem-tra-de-dung` / `dong-vai-nguoi-dung` (giao diện), `hoi-nhap-nhan-su` / `thiet-ke-dao-tao` (nhân sự, kỹ năng), `nhac-nho-dong-vien` (Rhino, nhắc nhở). Báo chủ dự án đã hỏi chuyên gia nào và họ góp ý gì.
- Nhắc **sao lưu** (Tổng quan → Tạo bản sao dự án) trước khi dán thay đổi lớn.
- **Cái gì xong trước thì gửi trước** (chủ dự án nhắc 19/10): khi làm nhiều sản phẩm một lúc (vd. PPT + video), phần nào xong và đã kiểm tra thì gửi ngay, không chờ xong hết mới gửi.
- Chủ dự án hay gửi file đã tự sửa. Khi nhận:
  - **Gộp 3 chiều** với bản trong repo (`git merge-file`), không ghi đè mất thay đổi của họ.
  - Rồi rà lỗi.
- Trước khi đề xuất gì, xem `bo-nao/Quyết định của chủ dự án.md` và file mảng liên quan trong `bo-nao/Quyết định/`: những gì đã nói "không cần" thì đừng đề xuất lại.

## Ghi nhớ và số liệu thật (bắt buộc – chủ dự án yêu cầu 18/11)
- **Mỗi lần sửa gì** (web, dữ liệu, quy tắc, tài liệu): ghi vào `bo-nao/Nhật ký thay đổi.md` – ngày · sửa gì · **VÌ SAO** (ai yêu cầu, lỗi gì) · file/hàm · kiểm thử · commit. **Việc lớn** ghi thêm vào ghi chú chủ đề. Làm sai thì ghi `bo-nao/Bài học của Claude.md`.
- **Câu hỏi có số liệu đơn hàng → tải số thật TRƯỚC khi trả lời**: ưu tiên Sheet "Tóm tắt đơn hàng cho trợ lý (web)" (web tự ghi mỗi giờ, số đúng như web); chưa có thì Sheet cầu nối + Sheet "CSDL Đơn hàng (web)" (trừ hủy / tạm dừng) – mã file ở `Liên kết và công cụ.md`. Sheet cầu nối (`Liên kết và công cụ.md`) qua Google Drive `download_file_content`, `exportMimeType: text/csv`; không dùng bản chụp cũ trong scratchpad. Nói rõ đọc lúc nào, không cộng HT-2026 (tab ĐƠN ƯU TIÊN: từ 28/11 là kênh riêng – cộng; trước đó là bản chép – không cộng), và số chưa trừ hủy / bớt / tạm dừng làm trên web. Không bao giờ nói "không có dữ liệu" khi chưa thử tải. Tải xong thì thêm 1 dòng tổng vào `bo-nao/Số liệu đơn hàng theo tuần.md`. Gặp tên gọi lạ của xưởng → tra / bổ sung `bo-nao/Từ điển nhà máy.md`.

## Văn bản gửi ra (bắt buộc – chủ dự án chốt 01/12)
- Thông báo, quy định, báo cáo, PDF, email: **không dùng chữ "Chủ sở hữu"** → ghi **"Ban điều hành"**; **không dùng chữ "Rhino"** → tên công ty **"Công ty TNHH Carbon Billiards"**. Chi tiết: `bo-nao/Quyết định/Quyết định – Chung.md`.

## Bảo mật (bắt buộc)
- **Không bao giờ ghi mật khẩu thật vào repo hay commit.**
- Dữ liệu JSON xuất từ Sheet (có thông tin cá nhân) chỉ để ở scratchpad, **không commit**.

## Quy tắc kỹ thuật không được quên
- **Web KPI:** `kpi-app/Code.gs`, `kpi-app/Index.html` (và `SoDo.html`, `HoatAnh.html`, `AmThanh.html`) là bản **sinh ra** từ `kpi-app/goc/` bằng `tests/va-code.py` và `tests/va-index.py` (mỗi tính năng là một "mục" vá). Sửa thì sửa script vá rồi dựng lại, đừng sửa tay bản sinh ra. Đổi `SoDo` thì phải gửi kèm `Index.html`. Hướng dẫn cho chủ dự án: `kpi-app/HUONG-DAN-CAP-NHAT.md`. Chi tiết: `bo-nao/KPI/`.
- Chạy kiểm thử liên quan trước khi commit: `bo-nao/KPI/KPI Kiểm thử.md`.
- **Sau mỗi lần sửa, rà soát** (chủ dự án yêu cầu 22/10; **nới 14/11: tính năng lớn thì rà toàn bộ, việc nhỏ chỉ rà + chạy kiểm thử phần liên quan**):
  - logic code (máy chủ + web);
  - logic hiển thị trên web (đúng quyền, đúng số, đúng trạng thái, điện thoại không tràn);
  - các công thức (KPI, định mức, xếp loại, điểm…).
  
- **Tab "ĐƠN ƯU TIÊN" trong Sheet đơn là KÊNH RIÊNG từ 28/11** (trước đó là bản chép của tab KHO; chủ dự án đã xóa các dòng trùng ở tab KHO): web đọc + ghi MỌI cột của đơn ưu tiên ở tab này, có nút lọc riêng, tính vào **làn Kho** và **kênh Kho trong mọi số liệu / hiển thị** (chủ dự án chốt 28/11 tối – không phải kênh riêng); tổng Kho = tab KHO + tab ĐƠN ƯU TIÊN. Dòng KHO còn trùng MÃ ĐƠN + TÊN với tab ưu tiên thì web bỏ dòng KHO và cảnh báo (`trungUu`). Khi trả lời số liệu: cộng cả 2 tab, nhưng số từ bản chụp trước 28/11 thì KHÔNG cộng tab ưu tiên. Hàng ưu tiên CHỈ là mã trong tab này (chữ "ưu tiên" trong Sheet không tính). **5 làn công suất (chủ dự án chốt 17/11 tối): Lẻ + POD 10% · Dealer 20% · Kho 50% · OEM 5% · A Đông 15%** (chỉnh lần 2 cùng tối; **đây là mặc định – từ 17/11 khuya chủ sở hữu tự chỉnh % / thứ tự dư / kênh → làn ở ⚙ Công suất, lưu `DH_LAN_CFG`, web + máy chủ đọc `cs.lan`**), làn hết việc thì phần dư **dồn hết theo thứ tự Dealer → Kho → OEM → A Đông** (rồi Lẻ + POD); trong mỗi làn trễ hạn + ★ + hàng ưu tiên trước rồi deadline sớm trước (`DH_LAN5` web = `DBK_LAN5` máy chủ). Làn + hạn đơn lẻ theo kênh (ngày làm: thường 7, POD 10, custom 15; mốc sớm 5/7/12 chỉ cảnh báo) + ngày dự kiến xong chỉ theo công suất 300 sp/ngày: xem `bo-nao/Quyết định/Quyết định – Đơn hàng.md`.
- **Luôn sắp xếp cho dễ nhìn, dễ theo dõi, dễ tổng hợp** (chủ dự án yêu cầu 01/11): mọi bảng / danh sách phải nhóm theo logic sản xuất (vd. gậy đánh / nhảy / phá; chuôi / chuôi nhảy / ngọn; full carbon → mix → glassfiber), có tổng từng nhóm.
  Rà xong mới commit. Báo cho chủ dự án biết đã rà những gì và tìm ra gì.

## Bộ não thứ hai `bo-nao/` (kiểu Obsidian)
- Mỗi ghi chú một chủ đề, tên file = tiêu đề, thư mục = nhóm (`KPI/`, `Chung/`; file ở gốc là ghi chú tổng hợp). Liên kết bằng `[[Tên ghi chú]]`, dòng 3 mỗi ghi chú ghi `Liên quan: [[...]]`.
- Ghi chú tổng hợp: [[00 Mục lục]], [[Bàn giao phiên]], [[Liên kết và công cụ]] (repo, link Drive, artifact, kết nối, skill, plugin), [[Việc chờ chủ dự án]], [[Lần dán lên Apps Script]], [[Quyết định của chủ dự án]] (file `.md` cùng tên ở gốc `bo-nao/`).
- **Giữ bộ não gọn** (chủ dự án chốt 29/11): [[Nhật ký thay đổi]] và [[Bàn giao phiên]] chỉ giữ khoảng 2 tuần gần nhất; phần cũ hơn chuyển (nguyên văn) sang file trong `bo-nao/Lưu trữ/` (vd. "Bàn giao phiên – lưu trữ đến 15-11"). [[Quyết định của chủ dự án]] chỉ giữ "Cách làm việc" + mục lục; quyết định theo mảng ở `bo-nao/Quyết định/` (Đơn hàng · KPI và sản xuất · Giao diện · Chung) – thêm quyết định mới vào đúng file mảng.
- **Tiết kiệm token (chủ dự án chốt 14/11, vì hết lưu lượng):**
  - **Chuyển phiên TRƯỚC khi bị tóm tắt** (chủ dự án chốt 29/11): phiên THẬT SỰ dài (đã làm nhiều việc lớn và sắp / đã bị tóm tắt 1 lần – KHÔNG chuyển chỉ vì vừa đọc 1 file lớn; phiên mới mở thì làm luôn, xem Bài học 29/11) thì Claude **chủ động** dừng ở mốc gọn, ghi mục "BÀN GIAO SANG PHIÊN MỚI" ở đầu `bo-nao/Bàn giao phiên.md` (trạng thái, commit cuối, việc tiếp theo, chỗ chờ chủ dự án), commit + push, rồi báo chủ dự án mở phiên mới kèm 1 câu lệnh để dán. Không đợi bị tóm tắt nhiều lần. Claude không tự đổi model được – gợi ý: việc nhỏ dùng **Sonnet** (`/model`), việc khó dùng Opus.
  - Chủ dự án tự sửa bằng AI khác thì chỉ cần nhắn phần đã đổi; nếu gửi cả file, so bằng `diff` rồi chuyển vào script vá, không đọc hết file.
  - **Chia việc với Qoder** (chủ dự án chốt 15/11): Qoder trên máy chủ dự án làm việc nhỏ (chữ, màu, ẩn/hiện, đổi chỗ), Claude làm việc lớn + gộp code. Việc nhỏ thì đưa chủ dự án lời dặn dán vào Qoder theo `kpi-app/HUONG-DAN-QODER.md` thay vì tự làm; nhận file Qoder sửa thì `diff` với bản sinh ra rồi chuyển vào nguồn (chỗ sửa có dấu `QODER dd/mm`).
  - Hỏi gộp một lần, không hỏi nhiều vòng.
- **Cập nhật bộ não** (không dồn chi tiết vào CLAUDE.md) – nới 14/11: bước 1–2 làm cuối mỗi việc lớn; bước 3–4 (dựng + đăng lại bản đồ) **một lần cuối ngày / cuối phiên**:
  1. Sửa ghi chú chủ đề: ngày, việc đã làm, tên hàm/file, số kiểm thử. Chủ đề mới → ghi chú mới + thêm vào `00 Mục lục.md`.
  2. Cập nhật `Việc chờ chủ dự án.md`, `Lần dán lên Apps Script.md`, `Quyết định của chủ dự án.md`, `Liên kết và công cụ.md` (link / mã file / công cụ mới) nếu có thay đổi.
  3. `python3 bo-nao/tao-ban-do.py` (báo lỗi nếu có liên kết hỏng) → dựng `bo-nao/ban-do.html`.
  4. Đăng lại trang bản đồ lên cùng link Artifact: Artifact publish với `url` = link dưới đây, `file_path` = `bo-nao/ban-do.html` (đọc artifact trước nếu phiên này chưa đọc).
- **Trang bản đồ bộ não web KPI (Artifact riêng tư của chủ dự án):** https://claude.ai/artifact/PXgStqzHKBtykmfvDch6GE
- Chủ dự án xem bằng trình duyệt (cả điện thoại) qua link trên, hoặc mở thư mục `bo-nao/` bằng Obsidian.

## Môi trường phiên đám mây
- Plugin khai báo trong `.claude/settings.json` có thể không tải được trên phiên đám mây; phiên đám mây chặn tự sửa `.claude/settings.json` ở chế độ Auto. Xem `bo-nao/Chung/Công cụ Claude.md`.
- Không chạy `playwright install`; Chromium có sẵn (`PW=/opt/node22/lib/node_modules/playwright`).
