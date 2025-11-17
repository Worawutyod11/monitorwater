let chart = null;
const options1 = { 
  timeZone: "Asia/Bangkok", 
  hour: '2-digit', 
  minute: '2-digit', 
  second: '2-digit' 
};


document.getElementById("toggleBtn").addEventListener("click", async () => {
  const powerEl = document.getElementById("sonoffPower");
  const current = powerEl.innerText.trim();
  const newState = current === "ON" ? "OFF" : "ON";

  try {
    const res = await fetch('/api/toggle', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ state: newState })
    });

    const result = await res.json();
    //console.log("✅ MQTT command sent:", result);

    // ไม่อัปเดตทันที รอรอบ fetchData มาอัปเดตสถานะใหม่
  } catch (err) {
    console.error("❌ Failed to send toggle command:", err);
  }
});


async function fetchData() {
  try {
    const res = await fetch('/api/data');
    const data = await res.json();
    //console.log('Fetched data:', data);

    // Update status indicators
    ['gateway', 'node', 'sonoff'].forEach(dev => {
      const el = document.getElementById(dev);
      el.innerText = data[dev];
      el.className = 'status ' + (data[dev] || 'offline');
    });
    // อัปเดต power status จาก MQTT
    const powerEl = document.getElementById('sonoffPower');
    powerEl.innerText = data.power;
    powerEl.className = 'power-status ' + data.power;

    // Update chart
    const labels = data.water.map(entry => 
  new Date(entry.time).toLocaleTimeString('th-TH', options1)
);

    const values = data.water.map(entry => entry.value);

    const ctx = document.getElementById('waterChart').getContext('2d');

    if (!chart) {
      const gradient = ctx.createLinearGradient(0, 0, 0, 400);
      gradient.addColorStop(0, 'rgb(0, 126, 253)');
      gradient.addColorStop(0.5, 'rgba(1, 149, 255, 0.5)');
      gradient.addColorStop(1, 'rgba(205, 253, 255, 0.35)');
      gradient.title = 'Water Level Gradient';
      gradient.id = 'waterGradient';


      chart = new Chart(ctx, {
        type: 'line',
        data: {
          labels: labels,
          datasets: [{
            label: 'Water Level',
            data: values,
            fill: true,
            backgroundColor: gradient,
            borderColor: 'rgb(0, 126, 253)',
            tension: 0.3,
            pointRadius: 0
          }]
        },
        options: {
          responsive: true,
          animation: false,
          scales: {
            x: {
              title: { display: true, text: 'Time' },
              ticks: { color: '#555' },
              grid: { display: false }
            },
            y: {
              min: 0,
              max: 1.5,
              title: { display: true, text: 'Level' },
              ticks: { color: '#555' },
              grid: { display: false }
            }
          },
          plugins: {
            legend: { display: false },
            tooltip: {
              enabled: true,
              mode: 'nearest',
              intersect: false,
              callbacks: {
                title: function(tooltipItems) {
                  // แสดงเวลา
                  return 'Time: ' + tooltipItems[0].label;
                },
                label: function(tooltipItem) {
                  return 'Water Level: ' + tooltipItem.formattedValue;
                }
              },
              backgroundColor: 'rgba(0,0,0,0.7)',
              titleFont: { size: 14, weight: 'bold' },
              bodyFont: { size: 13 },
              padding: 10,
              cornerRadius: 8
            },
            annotation: {
              annotations: {
                guideLineLow: {
                  type: 'line',
                  yMin: 0.7,
                  yMax: 0.7,
                  borderColor: 'red',
                  borderWidth: 2,
                  label: {
                    content: 'Low Limit (0.7)',
                    enabled: true,
                    position: 'start'
                  }
                },
                guideLineHigh: {
                  type: 'line',
                  yMin: 1.3,
                  yMax: 1.3,
                  borderColor: 'green',
                  borderWidth: 2,
                  label: {
                    content: 'High Limit (1.3)',
                    enabled: true,
                    position: 'start'
                  }
                }
              }
            }
          }
        }
      });
    } else {
      chart.data.labels = labels;
      chart.data.datasets[0].data = values;
      chart.update();
    }

    // เพิ่มอัปเดตค่า temp
    const tempEl = document.getElementById('tempValue');
    if (tempEl) {
      tempEl.innerText = (data.temp !== null && data.temp !== undefined)
        ? data.temp.toFixed(1) + ' °C'
        : 'N/A';
    }
  } catch (err) {
    console.error('Fetch failed:', err);
  }
}

setInterval(fetchData, 1000);
fetchData();
