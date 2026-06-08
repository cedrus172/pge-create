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
