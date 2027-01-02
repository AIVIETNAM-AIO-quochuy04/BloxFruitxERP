import json

path = r'D:\GAME_ERP\src\data\questions.json'
with open(path, 'r', encoding='utf-8') as f:
    qs = json.load(f)

updates = {
    64: {
        'question': 'Câu nói sau đây mô tả về loại quy trình nghiệp vụ nào? “… đề cập đến tất cả các hoạt động liên quan đến việc mua sắm hoặc tiếp nhận nguyên vật liệu (materials) được tổ chức sử dụng, chẳng hạn như raw materials cần để sản xuất sản phẩm.”',
    },
    65: {
        'question': 'Câu nói sau đây mô tả về loại quy trình nghiệp vụ nào? “… liên quan đến việc trực tiếp tạo ra sản phẩm bên trong tổ chức.”',
    },
    66: {
        'question': 'Câu nói sau đây mô tả về loại quy trình nghiệp vụ nào? “… bao gồm tất cả các bước liên quan đến việc bán và giao sản phẩm đến khách hàng của tổ chức.”',
    },
    67: {
        'question': 'Câu nói sau đây mô tả về loại quy trình nghiệp vụ nào? “… sử dụng dữ liệu lịch sử và dự báo bán hàng (sales forecasts) để lập kế hoạch nguyên vật liệu nào sẽ được mua và sản xuất, với số lượng bao nhiêu.”',
    },
    68: {
        'question': 'Câu nói sau đây mô tả về loại quy trình nghiệp vụ nào? “… hỗ trợ việc thiết kế và phát triển sản phẩm từ giai đoạn ý tưởng ban đầu cho đến khi sản phẩm ngừng kinh doanh.”',
    },
    69: {
        'question': 'Câu nói sau đây mô tả về loại quy trình nghiệp vụ nào? “… được sử dụng để lưu trữ và theo dõi nguyên vật liệu (materials).”',
    },
    70: {
        'question': 'Câu nói sau đây mô tả về loại quy trình nghiệp vụ nào? “… theo dõi tác động tài chính của các bước trong quy trình nhằm đáp ứng các yêu cầu báo cáo theo quy định pháp luật.”',
    },
    71: {
        'question': 'Câu nói sau đây mô tả về loại quy trình nghiệp vụ nào? “… tập trung vào báo cáo nội bộ để quản lý chi phí (costs) và doanh thu (revenues).”',
    },
    72: {
        'question': 'Câu nói sau đây mô tả về loại quy trình nghiệp vụ nào? “… bao gồm nhiều quy trình liên quan đến mọi khía cạnh quản trị con người trong tổ chức như tuyển dụng, đào tạo, quản lý lương thưởng và phúc lợi, tính lương (payroll)...”',
    },
    276: {
        'question': 'Thuật ngữ nào đại diện cho những gì công ty sở hữu, chẳng hạn như tiền mặt (cash), tồn kho nguyên vật liệu (inventory of materials) và nhà xưởng (buildings)?',
    },
    277: {
        'question': 'Phát biểu nào sau đây về business processes (quy trình nghiệp vụ) là ĐÚNG?',
        'options': [
            'Chúng được thực thi xuyên suốt nhiều bộ phận chức năng (multiple functions)',
            'Chúng được khởi phát bởi một tác nhân kích hoạt nào đó (trigger)',
            'Chúng bao gồm nhiều bước (multiple steps)',
            'Tất cả các đáp án trên đều đúng',
        ],
    },
    278: {
        'question': 'Phát biểu nào sau đây về reconciliation accounts (tài khoản đối chiếu) là KHÔNG đúng?',
        'options': [
            'Dữ liệu được hạch toán trực tiếp (posted directly) vào chúng',
            'Dữ liệu được hạch toán tự động vào chúng sau khi được ghi nhận vào sổ chi tiết (sub-ledger) tương ứng',
            'Reconciliation account bao gồm tổng các bút toán của các sub-ledger',
            'Không có đáp án nào ở trên',
        ],
    },
    279: {
        'question': '…………………. phản ánh tình hình tài chính của công ty tại một thời điểm cụ thể:',
    },
    280: {
        'question': 'Để sản xuất sản phẩm sữa X, công ty Vinamilk cần nhập khẩu sữa bột Y từ nhà cung cấp Z. Trong SAP ERP, Y được gọi là:',
    },
    281: {
        'question': 'Để bắt đầu quy trình order-to-cash, chứng từ nào có thể được nhận từ khách hàng trước tiên? (Chọn đáp án đúng nhất)',
    },
    282: {
        'question': 'Các tác vụ trong quy trình Fulfillment trên hệ thống SAP được thực hiện bởi nhân viên của phòng ban nào?',
        'options': [
            'Phòng Sales & Distribution (SD)',
            'Phòng Financial Accounting (FI)',
            'Phòng Materials Management (MM)',
            'Tất cả các đáp án trên',
        ],
    },
    283: {
        'question': 'Nhóm chứng từ nào là transaction data được tạo ra từ quy trình procure-to-pay?',
        'options': [
            'Customer inquiry, Quotation, Sales order, Outbound delivery document, Packing list, Goods issue, Invoice, Confirmation of Payment',
            'Purchase requisition, Request for quotation, Quotation, Purchase order, Goods receipt, Packing list, Invoice, Confirmation of payment',
            'Purchase requisition, planned order, production order, goods receipt, goods issue',
            'Không có đáp án nào ở trên',
        ],
    },
    284: {
        'question': '……………. liên quan đến việc cân đối nhu cầu nguyên vật liệu (demand for materials) trong tổ chức với nguồn cung (supply):',
    },
    285: {
        'question': 'Master data mà doanh nghiệp sử dụng để xác định giá bán (selling prices) của sản phẩm là:',
    },
    286: {
        'question': 'Phát biểu nào sau đây là KHÔNG đúng?',
        'options': [
            'Accounts receivable accounting (kế toán phải thu) liên quan đến khách hàng',
            'Expenses (chi phí) là những gì công ty nợ người khác, bao gồm tiền nợ nhà cung cấp (vendors) và các khoản vay từ tổ chức tài chính',
            'Accounts payable accounting (kế toán phải trả) không liên quan đến quy trình fulfillment',
            'Trong accounts receivable accounting, khi thanh toán được thực hiện thì tài khoản ngân hàng (bank account) được ghi nợ (debited) và tài khoản khách hàng tương ứng được ghi có (credited)',
        ],
    },
    287: {
        'question': 'Thuật ngữ nào đề cập đến các quy trình nghiệp vụ (business processes) không được thực hiện bởi một nhóm hay một chức năng đơn lẻ?',
    },
    288: {
        'question': 'Trong quy trình fulfillment, khi Goods issue (xuất kho) được tạo ra, những tài khoản nào sẽ bị tác động?',
        'options': [
            'Tài khoản Inventory tăng, tài khoản Customer receivable tăng',
            'Tài khoản Inventory tăng, tài khoản Cost of goods sold giảm',
            'Tài khoản Inventory giảm, tài khoản Cost of goods sold tăng',
            'Tài khoản Inventory giảm, tài khoản Customer receivable giảm',
        ],
    },
    289: {
        'question': 'Thuật ngữ nào đề cập đến danh mục tài khoản có thứ tự cấu thành nên sổ cái (general ledger) của công ty?',
    },
    290: {
        'question': 'Trong quy trình Fulfillment, khi Invoice (hóa đơn) được tạo ra, những tài khoản nào sẽ bị tác động?',
        'options': [
            'Tài khoản Revenue tăng, tài khoản Customer receivable tăng',
            'Tài khoản Revenue tăng, tài khoản Cost of goods sold tăng',
            'Tài khoản Revenue giảm, tài khoản Cost of goods sold giảm',
            'Tài khoản Revenue giảm, tài khoản Customer receivable giảm',
        ],
    },
    291: {
        'question': 'Kiểm tra đối chiếu 3 bên (three-way match) bao gồm những chứng từ nào sau đây?',
    },
    292: {
        'question': 'Thuật ngữ nào đại diện cho các khoản nợ mà công ty phải trả cho đối tác bên ngoài, bao gồm nợ nhà cung cấp (supplier) và các khoản vay từ tổ chức tài chính?',
    },
    293: {
        'question': 'Quy trình nào sử dụng dữ liệu lịch sử và dự báo bán hàng (sales forecasts) để lập kế hoạch mua sắm và sản xuất nguyên vật liệu?',
    },
    294: {
        'question': 'Phát biểu nào sau đây về reconciliation accounts (tài khoản đối chiếu) là KHÔNG đúng?',
        'options': [
            'Dữ liệu được hạch toán trực tiếp (posted directly) vào chúng',
            'Dữ liệu được hạch toán tự động vào chúng sau khi được ghi nhận vào sổ chi tiết (sub-ledger) tương ứng',
            'Reconciliation account bao gồm tổng các bút toán của các sub-ledger',
            'Không có đáp án nào ở trên',
        ],
    },
    295: {
        'question': 'Thành phần nào sau đây được dùng để báo cáo dữ liệu nhằm đáp ứng các yêu cầu pháp lý và quy định (legal and regulatory requirements)?',
    },
    296: {
        'question': 'Phát biểu “Công ty ABC sẽ đạt lợi nhuận ít nhất 200.000 USD trong năm 2017” thể hiện:',
        'options': [
            'Mục tiêu doanh nghiệp (Business goal)',
            'Sứ mệnh doanh nghiệp (Business mission)',
            'Tầm nhìn doanh nghiệp (Business vision)',
            'Tất cả các đáp án trên',
        ],
    },
    297: {
        'question': 'Phương trình nào sau đây biểu diễn sự cân bằng của các tài khoản bảng cân đối kế toán (balance sheet accounts) trong phân hệ FI?',
    },
    298: {
        'question': 'Những bước nào sau đây trong quy trình fulfillment có tác động đến tài chính (financials) của công ty nhận đơn hàng từ khách hàng?',
        'options': [
            'Nhận customer inquiry, gửi quotation',
            'Gửi quotation',
            'Nhận customer purchase order',
            'Giao hàng (send shipment), nhận thanh toán từ khách hàng (receive customer payment)',
        ],
    },
    299: {
        'question': 'Chứng từ nào sau đây cung cấp thông tin về nội dung hàng hóa bên trong một lô hàng (shipment)?',
    },
    300: {
        'question': 'Thông tin nào giúp quản lý và kiểm soát toàn bộ quy trình fulfillment?',
    },
    # Chapter 7 (19 missing UIT exam questions in Vietnamese, keeping ERP terms intact)
    301: {
        'question': 'Hệ thống ERP giúp:',
        'options': [
            'Đáp ứng các nhu cầu khác nhau của khách hàng',
            'Giải quyết xung đột giữa các bộ phận',
            'Tự động hóa quy trình và chức năng kinh doanh, xử lý thông tin, v.v.',
            'Tất cả đáp án đều đúng',
        ],
    },
    302: {
        'question': 'Khái niệm MRP run nghĩa là:',
        'options': [
            'Tính toán thời gian lead time cho sản xuất',
            'Tạo các procurement (Manufacturing Order hoặc Purchase Order) với số lượng đặt hàng hoặc sản xuất cần thiết',
            'Là một phương thức được gọi tự động hoặc bằng tay',
            'Tính toán số lượng nguyên vật liệu cần thiết cho sản xuất',
        ],
    },
    303: {
        'question': 'Sử dụng đối tượng nào sau đây để nhà quản lý kho ghi nhận việc nhập hàng?',
        'options': [
            'Supplier Invoice',
            'Delivery',
            'Purchase Order',
            'Incoming Shipment / Inbound Delivery',
        ],
    },
    304: {
        'question': 'TÀI KHOẢN PHẢI TRẢ (TK 331 - Accounts Payable) dùng để ghi nhận CÔNG NỢ của đối tượng nào sau đây?',
        'options': [
            'Nhà cung cấp (Vendor / Supplier)',
            'Đối tượng khác',
            'Nhân viên',
            'Khách hàng',
        ],
    },
    305: {
        'question': 'Trong quy trình sản xuất (Production Process), dữ liệu nào được liệt kê sau đây là dữ liệu giao dịch (transaction data)?',
        'options': [
            'Bill of Material (BOM)',
            'Product information',
            'Work Center',
            'Production Order (Manufacturing Order)',
        ],
    },
    306: {
        'question': 'Khi khách hàng nhận hàng từ công ty và muốn biết chuyến hàng này là cho lệnh mua hàng nào (Purchase Order) của khách hàng, phía công ty sẽ làm sao để hỗ trợ khách hàng?',
        'options': [
            'Không có cách nào',
            'Không cần kiểm tra, cứ giao hàng',
            'Cùng với khách hàng rà soát lại các đơn mua hàng (Purchase Order) của khách hàng',
            'Sử dụng reference code trong phiếu xuất kho (Delivery Order) để lưu mã đơn mua hàng (Purchase Order) của khách hàng',
        ],
    },
    307: {
        'question': 'Hoạch định chương trình sản xuất (Planning of Production Program) là:',
        'options': [
            'Ám chỉ chiến lược sản xuất MTO (Make-to-Order) & MTS (Make-to-Stock)',
            'Quyết định số lượng nguyên vật liệu cần sản xuất',
            'Quyết định số lượng nguyên vật liệu cần mua',
            'Các đáp án khác đều SAI',
        ],
    },
    308: {
        'question': 'Một Request for Quotation (RFQ) có thể có:',
        'options': [
            'Duy nhất 1 lệnh mua hàng (Purchase Order) tương ứng',
            'Nhiều hơn một Quotation',
            'Duy nhất một nhà cung cấp (Vendor)',
            'Duy nhất một Quotation tương ứng',
        ],
    },
    309: {
        'question': 'Trong quy trình mua hàng (Procurement Process), chứng từ nào sau đây KHÔNG tương tác với phân hệ kế toán (FI)?',
        'options': [
            'Hóa đơn (Invoice)',
            'Phiếu thanh toán (Phiếu chi / Báo Nợ)',
            'Đơn mua hàng (Purchase Order)',
            'Phiếu nhập kho (Goods Receipt)',
        ],
    },
    310: {
        'question': 'Chi phí nào sau đây là chi phí khi triển khai ERP?',
        'options': [
            'Phần cứng (Hardware)',
            'Tư vấn (Consulting)',
            'Đào tạo (Training)',
            'Tất cả các đáp án',
        ],
    },
    311: {
        'question': 'Điều nào sau đây là ĐÚNG về phạm vi sử dụng hệ thống ERP?',
        'options': [
            'Hệ thống ERP chỉ được sử dụng cho các tổ chức lớn',
            'Hệ thống ERP được sử dụng trong cả các tổ chức lớn và nhỏ',
            'Hệ thống ERP chỉ được sử dụng trong các tổ chức nhỏ',
            'Hệ thống ERP chỉ được sử dụng trong lập kế hoạch dài hạn',
        ],
    },
    312: {
        'question': 'Điều nào sau đây là “CỐT LÕI” của hệ thống ERP?',
        'options': [
            'Con người, nhân viên sử dụng',
            'Khách hàng',
            'Cơ sở dữ liệu (Database)',
            'Thông tin',
        ],
    },
    313: {
        'question': 'Sự khác biệt cơ bản trong một tổ chức trước và sau khi triển khai ERP là gì?',
        'options': [
            'Cơ sở dữ liệu giữa các phòng ban có thể chia sẻ cho nhau',
            'Cơ sở dữ liệu tập trung cho tất cả các phòng ban',
            'Các phòng ban có thể không cùng chung một vị trí địa lý',
            'Tất cả những điều trên',
        ],
    },
    314: {
        'question': 'Khái niệm Account trong phân hệ CRM được hiểu là đối tượng:',
        'options': [
            'Doanh nghiệp khách hàng, đối tác hoặc kể cả đối thủ',
            'Tài khoản kế toán',
            'Tài khoản ngân hàng',
            'Tài khoản người dùng',
        ],
    },
    315: {
        'question': 'Khái niệm Lead trong phân hệ CRM trên ERP ám chỉ:',
        'options': [
            'Đầu mối liên hệ bán hàng (Sales contact / prospect)',
            'Người dẫn đầu doanh nghiệp khách hàng',
            'Cơ hội bán hàng (Opportunity)',
            'Thời gian giao hàng dự kiến',
        ],
    },
    316: {
        'question': 'Trong quy trình bán hàng (Sales Process), dữ liệu nào được liệt kê sau đây là dữ liệu nền (Master Data)?',
        'options': [
            'Danh mục khách hàng (Customer Master Data)',
            'Báo giá (Quotation)',
            'Hóa đơn (Invoice)',
            'Phiếu xuất kho (Delivery Order)',
        ],
    },
    317: {
        'question': 'Quan điểm nào sau đây về mối liên hệ giữa phân hệ CRM trên ERP là ĐÚNG?',
        'options': [
            'Cơ sở dữ liệu khách hàng của CRM nên tách riêng ra so với ERP',
            'CRM là nền tảng tốt nhất để phát triển ERP',
            'ERP có thể vận hành mà không cần có phân hệ CRM',
            'CRM không nên tách riêng biệt so với ERP',
        ],
    },
    318: {
        'question': 'CUSTOMER LEAD TIME thể hiện khoảng thời gian nào sau đây?',
        'options': [
            'Thời gian trung chuyển',
            'Thời gian gom hàng và đóng gói',
            'Thời gian chất hàng',
            'Thời gian giao hàng hứa với khách khi nhận đơn hàng (Sales Order)',
        ],
    },
    319: {
        'question': 'Giá bán của sản phẩm được cấu hình ở:',
        'options': [
            'Trường Sale Price trong Product Master Data',
            'Trong Price List Master Data',
            'Trường Cost Price trong Product Master Data',
            'Không có đáp án',
        ],
    },
}

updated_count = 0
for q in qs:
    if q['id'] in updates:
        u = updates[q['id']]
        q['question'] = u['question']
        if 'options' in u:
            q['options'] = u['options']
        updated_count += 1

with open(path, 'w', encoding='utf-8') as f:
    json.dump(qs, f, ensure_ascii=False, indent=2)

print(f'Translated {updated_count} questions to Vietnamese (keeping ERP terms)! Total: {len(qs)}')
