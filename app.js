// ===== Trình tạo hóa đơn điện PG&E =====

const $ = (s, ctx = document) => ctx.querySelector(s);
const $$ = (s, ctx = document) => [...ctx.querySelectorAll(s)];

// Mặc định để có thể "Đặt lại"
const defaults = {};
$$('[data-bind]').forEach(el => { defaults[el.dataset.bind] = el.value; });

// Cập nhật tất cả các phần tử [data-out="key"] với giá trị
function setOut(key, value) {
  $$(`[data-out="${key}"]`).forEach(el => { el.textContent = value; });
}

// Render lại toàn bộ hóa đơn từ các input
function render() {
  const data = {};
  $$('[data-bind]').forEach(el => { data[el.dataset.bind] = el.value; });

  // Map trực tiếp
  Object.keys(data).forEach(k => setOut(k, data[k]));

  // Các trường dẫn xuất / lặp lại
  setOut('website2', data.website);
  setOut('dueDate2', data.dueDate);
  setOut('dueDate3', data.dueDate);
  setOut('custTypeUpper', (data.custType || '').toUpperCase());
  setOut('addrExtraUpper', (data.addrExtra || '').toUpperCase());

  // Thanh toán: hiển thị có dấu trừ rõ ràng
  let pay = (data.payments || '').trim();
  if (pay && !pay.startsWith('-') && parseFloat(pay.replace(/,/g, '')) > 0) pay = '-' + pay;
  setOut('paymentsFmt', pay ? (pay.startsWith('-') ? '-$' + pay.slice(1) : '$' + pay) : '');

  renderChart(data.chart, data.chartLabels);
}

// Vẽ biểu đồ cột
function renderChart(raw, labelsRaw) {
  const chart = $('#chart');
  if (!chart) return;
  const vals = (raw || '').split(',').map(v => parseFloat(v.trim()) || 0);
  const labels = (labelsRaw || '').split(',').map(v => v.trim());
  const max = Math.max(...vals, 1);

  chart.innerHTML = '';
  // nhãn lưới $600 / $0 cho giống mẫu
  const top = document.createElement('span');
  top.className = 'gridlabel';
  top.style.top = '6px';
  top.textContent = '$600';
  const bot = document.createElement('span');
  bot.className = 'gridlabel';
  bot.style.bottom = '20px';
  bot.textContent = '$0';
  chart.append(top, bot);

  vals.forEach((v, i) => {
    const bar = document.createElement('div');
    bar.className = 'chart__bar';
    bar.style.height = Math.max(2, (v / max) * 100) + '%';
    if (labels[i]) {
      const lbl = document.createElement('small');
      lbl.textContent = labels[i];
      bar.appendChild(lbl);
    }
    chart.appendChild(bar);
  });
}

// ===== Điền nhanh từ dữ liệu dán vào =====
const pad = n => String(n).padStart(2, '0');
const fmtDate = dt => `${pad(dt.getMonth() + 1)}/${pad(dt.getDate())}/${dt.getFullYear()}`;
const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const fmtMoney = n => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// Ghi giá trị vào ô input theo data-bind (nếu tồn tại)
function setVal(bind, value) {
  const el = $(`[data-bind="${bind}"]`);
  if (el && value != null) el.value = value;
}

// Số tài khoản ngẫu nhiên theo dạng mẫu 2858358799-4
function randomAccountNo() {
  return `2858358${String(randInt(0, 999)).padStart(3, '0')}-${randInt(0, 9)}`;
}

// "Kaminsky, Cathie" -> "CATHIE KAMINSKY"
function formatName(raw) {
  const parts = raw.split(',').map(s => s.trim()).filter(Boolean);
  const full = parts.length >= 2 ? `${parts[1]} ${parts[0]}` : raw.trim();
  return full.toUpperCase();
}

// "4124751689" -> "1-412-475-1689"
function formatPhone(raw) {
  const d = (raw || '').replace(/\D/g, '');
  if (d.length === 11 && d[0] === '1') return `1-${d.slice(1, 4)}-${d.slice(4, 7)}-${d.slice(7)}`;
  if (d.length === 10) return `1-${d.slice(0, 3)}-${d.slice(3, 6)}-${d.slice(6)}`;
  return raw.trim();
}

// Phân tích 1 dòng dữ liệu rồi điền vào toàn bộ form
function autoFill() {
  const line = ($('#quickInput').value || '').trim();
  if (!line) return;
  const f = line.split('/').map(s => s.trim());
  // f[2]=Họ, Tên | f[3]=địa chỉ | f[4]=thành phố | f[5]=điện thoại

  // Tên khách hàng
  if (f[2]) setVal('custName', formatName(f[2]));

  // Địa chỉ + thành phố (xử lý cả khi gộp chung trong f[3])
  let street = f[3] || '';
  let city = f[4] || '';
  if (!city && street.includes(',')) {
    const i = street.indexOf(',');
    city = street.slice(i + 1).trim();
    street = street.slice(0, i).trim();
  }
  if (street) { setVal('addrStreet', street); setVal('officeLine1', street); }
  if (city) { setVal('addrCity', city); setVal('officeLine2', city); setVal('payeeLine3', city); }

  // Điện thoại
  if (f[5]) setVal('phone', formatPhone(f[5]));

  // ---- Trường tạo tự động ----
  setVal('accountNo', randomAccountNo());

  const now = new Date();
  setVal('statementDate', fmtDate(new Date(now.getFullYear(), now.getMonth() - 2, 4))); // ngày 04, 2 tháng trước
  setVal('dueDate', fmtDate(new Date(now.getFullYear(), now.getMonth() - 1, 5)));        // ngày 05, 1 tháng trước

  // Số dư trước random 1000-2000; đã thanh toán = -số dư; chưa thanh toán = 0
  const prevStr = fmtMoney(randInt(100000, 200000) / 100);
  setVal('prevAmount', prevStr);
  setVal('payments', '-' + prevStr);
  setVal('unpaid', '0.00');

  // Phí điện kỳ này = tổng phải trả, random 60-100
  const chargeStr = fmtMoney(randInt(6000, 10000) / 100);
  setVal('currentCharges', chargeStr);
  setVal('totalDue', chargeStr);

  render();
}

// Tạo dữ liệu biểu đồ ngẫu nhiên (12 cột), thỉnh thoảng có cột cao đột biến
function generateChart() {
  const vals = Array.from({ length: 12 }, () =>
    Math.random() < 0.12 ? randInt(350, 460) : randInt(80, 240)
  );
  setVal('chart', vals.join(','));
  render();
}

$('#autoFillBtn').addEventListener('click', autoFill);
$('#genChartBtn').addEventListener('click', generateChart);

// Gắn sự kiện input
$$('[data-bind]').forEach(el => el.addEventListener('input', render));

// Nút in
$('#printBtn').addEventListener('click', () => window.print());

// Nút đặt lại
$('#resetBtn').addEventListener('click', () => {
  $$('[data-bind]').forEach(el => { el.value = defaults[el.dataset.bind]; });
  render();
});

// Render lần đầu
render();
