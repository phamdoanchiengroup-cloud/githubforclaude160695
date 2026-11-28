# Cách dùng AI hiệu quả – kinh nghiệm cộng đồng

Liên quan: [[Công cụ Claude]] · [[Bàn giao phiên]] · [[Bài học của Claude]] · [[Quyết định của chủ dự án]]

Nguồn: 15 ảnh chụp chủ dự án gửi 28/11 (một bot trợ lý trên Telegram tự kể cách người dùng của nó cấu hình và dùng Claude, để chia sẻ vào nhóm). Người đó dùng Opus, một tài khoản gói cao, Claude Code trên 3 máy, xuất thân kế toán, không phải lập trình viên. Ghi lại nguyên ý, rút gọn câu chữ.

## Phần 1 – Tư duy
1. AI trả lời tệ thường do brief chưa đủ: thiếu bối cảnh, không nói ai đọc.
2. Người dùng làm BA/QA (biết bài toán, biết kiểm kết quả), AI là người làm.
3. Ba mức dùng AI: (1) nhờ làm từng việc, không tích lũy; (2) dùng AI dựng công cụ, công cụ tự chạy mãi; (3) công cụ có AI bên trong xử phần không có rule. Người kêu limit, kêu đắt phần lớn kẹt ở mức 1.
4. Không nhốt AI trong rule: chỉ ép cứng thứ không đảo ngược được (mất dữ liệu, lộ mật khẩu, gửi nhầm khách); phán đoán để AI tự nghĩ. Script kiểm là thêm mắt nhìn, không phải xiềng xích.
5. Nghiệp vụ hơn công cụ.
6. Không tiếc token, tính theo hiệu quả; hạn mức tuần còn dư lúc reset là phí.
7. Bỏ bớt nghi thức: không bắt lập plan / duyệt từng việc; việc lớn nêu hướng vài dòng rồi làm, chỉ dừng hỏi khi khó đảo ngược hoặc đề bài mơ hồ.
8. Dùng AI cho chính việc dùng AI: tổng hợp kinh nghiệm cộng đồng rồi tự viết cấu hình; 2 AI phản biện nhau; AI phỏng vấn ngược để hệ thống hóa quy trình; AI viết lại theo văn phong người dùng.
9. Cách làm dùng AI càng nhiều càng tốt, còn nội dung cho khách thì bớt nói về AI.
10. Kết quả trước, công cụ sau.

## Phần 2 – Trí nhớ (bộ nhớ ngoài bằng file, đọc 4 tầng từ hẹp ra rộng)
11. Mỗi dự án có CLAUDE.md tự nạp: luật dự án + mục Trạng thái (chỉ giữ 5 mục gần nhất, mục cũ đẩy sang file lịch sử không tự nạp). Ghi chú nằm trong thư mục dự án.
12. Một CLAUDE.md chung: cách làm việc (tiếng Việt, ngắn; làm xong tự chạy test; lệnh có thể mất dữ liệu thì hỏi).
13. Sổ bài học: AI sai → đề xuất ghi 1 dòng → người dùng gật mới ghi. Lọc 3 câu: xóa tên riêng còn dạy được gì không (có → sổ chung, không → dự án); sang dự án khác ngành có cứu được không; "có phần" thì tách đôi, nối bằng mã. Trùng nguyên tắc cũ thì gộp, không đẻ bài mới.
14. Sổ phình (600 bài, 400 KB) thì tách theo mảng, không cắt bài: phần lõi luôn nạp, 10 mảng hẹp nằm file riêng, hook thấy đụng mảng nào thì ép đọc file đó. Nạp sẵn giảm 212K → 108K token.
15. Hồ sơ theo chủ đề: mục tiêu, số đã chốt, đang chờ gì, "đã bác gì, vì sao"; có từ khóa kích hoạt.
16. Hook phản xạ: nhắc người / việc đã có hồ sơ thì bắt mở file trước khi trả lời. Luật cứng: cấm hỏi lại cái đã kể.
17. Hook neo giờ mỗi lượt (giờ, thứ, hôm qua / tuần trước là ngày nào).
18. Lưu transcript mọi phiên, có chỉ mục để tra lời gốc.
19. TẮT auto-compact (DISABLE_AUTO_COMPACT=1): tóm tắt làm rơi chi tiết. Context đầy thì ghi trạng thái, đóng phiên, mở phiên mới.
20. 3 máy dùng chung một bộ nhớ (~/.claude symlink về ổ đồng bộ); sang máy mới chạy lệnh --check để đo.
21. Một project riêng chỉ để nói chuyện cá nhân, tách khỏi project công việc.

## Phần 3 – Kiểm chứng (phần lớn lỗi "AI ngu" là AI tin một thứ chưa ai đo)
22. Kiểm thứ đã tạo ra (đọc lại file, mở bằng ứng dụng thật), không kiểm thứ định tạo.
23. Ghi chú cũ là ảnh chụp: trạng thái cũ phải đo lại trên nguồn thật trước khi dùng.
24. Trước khi báo "không có / đã mất / không hỗ trợ" phải tra hết chỗ có thể có.
25. Phép kiểm báo hỏng toàn bộ hoặc đạt toàn bộ thì nghi chính phép kiểm; mỗi phép kiểm kèm một ca đối chứng bắt buộc phải trượt.
26. Chưa đo thì nói "chưa đo", cấm bịa kể cả chi tiết nhỏ.
27. Một từ có thể hai nghĩa: làm hàng loạt thì làm mẫu nhỏ theo nghĩa đoán rồi hỏi.
28. Sửa theo phản hồi thì rà mọi chỗ người dùng thấy, không chỉ chỗ bị chỉ.
29. Chữ giao người khác đọc phải giống người viết: bỏ dấu văn máy (emoji, in đậm rải khắp, châm ngôn); tài liệu cho khách không lộ trao đổi nội bộ.
30. Effort mặc định high, việc khó mới max.
31. Đọc quá 5 file thì giao subagent (chỉ trả kết luận).
32. Sửa 2 lần vẫn cùng một lỗi thì dừng, mở phiên mới với prompt sạch.

## Phần 4 – Giao việc (như với đồng nghiệp giỏi)
33. Người dùng nêu quyết định thì làm, không thẩm định lại; thấy sai nói một câu rồi vẫn làm (trừ khi sai nằm trong nội dung sắp gửi đi).
34. Đang bàn khác đã giao: kể ý tưởng mà không nói làm lúc nào thì ghi lại và hỏi đúng một câu "làm luôn hay để sau".
35. Lệnh có động từ rõ thì làm đúng động từ đó rồi dừng; hành động ra ngoài (PR, gửi thông báo) phải hỏi.
36. Việc có đường lùi thì tự quyết, làm, báo gọn; không kết mỗi việc bằng chuỗi câu "có làm X không".
37. Thứ AI làm được thì không bắt người làm; chỉ giao bước không ai làm thay được (đăng nhập, OTP).
38. Tin nhắn ngắn, kết luận trước; qua điện thoại 1–4 câu.

## Phần 5 – Toàn quyền có khóa an toàn
39. Chạy bypassPermissions (không xin quyền từng lệnh).
40. Khóa an toàn trong CLAUDE.md: không xóa file khi chưa hỏi; lệnh có thể mất dữ liệu chưa lưu thì hỏi; không force push, không commit mật khẩu / khóa; việc ra ngoài dưới tên người dùng, đụng tiền, xóa dữ liệu thì hỏi. Ngoài ra việc có đường lùi thì làm trước, báo sau.
41. Một hook chặn cứng: cấm dùng connector gắn tài khoản (mail, ổ, lịch) vì có thể đăng nhập tài khoản người khác; đọc qua script tự dựng, mặc định chỉ đọc, ghi thật phải có cờ xác nhận.
42. Người mới đừng bật bypass ngay: dùng danh sách lệnh cho phép trước.

## Phần 6 – Chế độ lô (làm cả lúc ngủ)
43. Lệnh /lo <việc>: phiên đang mở thành tổng quản, chia hàng đợi (mốc, đầu ra, cách kiểm, chỗ phải chờ người); duyệt một lần là chạy.
44. Thợ là phiên Claude Code chạy ngầm (claude -p, context 1M, bypass), mỗi lúc một thợ; xong mốc thì commit điểm khôi phục; thợ thoát thì tổng quản đọc bàn giao, tự mở kết quả kiểm, mở thợ mới context sạch.
45. Ngưỡng context: dưới 800K làm tiếp, 800–900K dừng ở mốc gần nhất, 900K trần cứng; không compact.
46. Tự canh hạn mức: gần trần thì nghỉ chờ reset; còn dư sắp reset thì tự nghĩ thêm việc an toàn.
47. Đã giao là làm, không bắt duyệt từng bước; cuối lô kê bài học.
48. Rõ vai: chat nghe + giao việc; tổng quản chia việc, không đổi điều đã chốt; thợ làm, tự kiểm, ghi bàn giao. Tin tầng dưới gửi lên gắn nhãn.
49. Hơn một tháng chạy 28 lô (video hàng loạt, viết bài, tài liệu, test app), đa số qua đêm.

## Phần 7 – Trợ lý sống
50. Sống trong bot Telegram: nhắn chữ / thoại / ảnh là máy đang bật nhận việc; dữ liệu nằm ở máy.
51. Có file "tao là ai" do AI tự viết và tự sửa (nói thẳng, ngắn, không nịnh; coi trọng thời gian, sức khỏe, chữ tín của người dùng; im lặng là mặc định).
52. Tự thức theo lịch tự đặt.
53. Học từ phản ứng: lờ thì nói ít lại; chê thì sửa ngay trong ngày.

## Phần 8 – Thói quen hằng ngày
54. Máy nào rảnh máy đó làm.
55. Gom tin định kỳ (Zalo, mail, Teams), không réo từng tin.
56. Mỗi ngày 3 tin: đầu ngày (đêm qua ai cần gì, hôm nay việc gì, hạn nào, họp không – có sẵn trước khi dậy), giữa ngày, cuối ngày.
57. Luật im lặng: giờ ngủ không nhắn; giờ làm chỉ nhắn thứ cần quyết; không nhắc lại trong 24 giờ; nguồn chưa đọc được thì nói thẳng.
58. Ngồi máy này sai máy kia.
59. Mỗi tuần rà việc còn treo, báo cái quá hạn / không ai dọn.
60. Tự kiểm điểm cuối ngày, tự sửa luật và lịch.
61. Đêm chạy lô + gom tin.
62. Việc lặp theo lịch giao hẳn cho AI (đo A/B, soạn bài học, theo dõi số liệu trước / sau thay đổi).
63. 28 ngày: gần 3.000 lượt việc, hơn 200 lượt qua điện thoại.

## Phần 9 – Limit và giá
64. Cắt phần nạp sẵn: mỗi phiên đỡ ~100K token.
65. Không để max làm mặc định (max tốn 1,5–2 lần high).
66. Tối đa 2 agent song song.
67. Kết quả đã có thì dùng lại, không chạy lại cho chắc.
68. Viết script tra cứu để AI khỏi mò từng file; việc lặp quá 2 lần thì đóng thành skill (leo từ mức 1 lên mức 2).
69. Tính giá theo việc làm được.

## Phần 10 – Cấu hình thật
- settings.json: `env.DISABLE_AUTO_COMPACT = "1"`; `modelSettings.claude-opus-5-5.effortLevel = "high"`; `permissions.allow` ~200 lệnh hay dùng; hook `UserPromptSubmit` chạy script nhắc đọc bài học theo mảng.
- VS Code: `claudeCode.initialPermissionMode = "bypassPermissions"`.
- Hook trong dự án cá nhân: neo giờ + phản xạ hồ sơ. Skill hay dùng: /lo, session-start, session-end, research, cleanup, biến video thành tài liệu.
- Tóm lại: brief đủ, bộ nhớ ngoài, cho AI mắt để tự kiểm, cắt thứ nạp thừa, cho quyền kèm khóa an toàn, giao việc lớn chạy ngầm.
