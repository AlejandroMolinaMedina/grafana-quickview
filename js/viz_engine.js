window.GrafanaApp = window.GrafanaApp || {};

window.GrafanaApp.vizEngine = {
  renderNativeChart: (canvas, data, labels) => {
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    
    // Set actual size
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const width = rect.width;
    const height = rect.height;
    const padding = 20;
    const graphWidth = width - padding * 2;
    const graphHeight = height - padding * 2;

    const maxVal = Math.max(...data, 1) * 1.1;

    // Grid and Labels
    ctx.strokeStyle = '#2c323a';
    ctx.lineWidth = 0.5;
    ctx.fillStyle = '#7b838b';
    ctx.font = '9px sans-serif';
    ctx.textAlign = 'right';

    for (let i = 0; i <= 4; i++) {
      const y = padding + (graphHeight / 4) * i;
      const val = maxVal - (maxVal / 4) * i;
      
      // Grid line
      ctx.beginPath();
      ctx.moveTo(padding, y);
      ctx.lineTo(width - padding, y);
      ctx.stroke();

      // Y Label
      ctx.fillText(val.toFixed(0), padding - 5, y + 3);
    }

    // X Labels (only start, mid, end to avoid clutter)
    ctx.textAlign = 'center';
    const xLabelsIndices = [0, Math.floor(labels.length / 2), labels.length - 1];
    xLabelsIndices.forEach(i => {
      const x = padding + (graphWidth / (labels.length - 1)) * i;
      ctx.fillText(labels[i], x, height - 5);
    });

    // Points
    const points = data.map((val, i) => ({
      x: padding + (graphWidth / (data.length - 1)) * i,
      y: padding + graphHeight - (val / maxVal) * graphHeight
    }));

    // Fill
    const gradient = ctx.createLinearGradient(0, padding, 0, height - padding);
    gradient.addColorStop(0, 'rgba(255, 115, 0, 0.2)');
    gradient.addColorStop(1, 'rgba(255, 115, 0, 0)');
    ctx.beginPath();
    ctx.moveTo(points[0].x, height - padding);
    points.forEach(p => ctx.lineTo(p.x, p.y));
    ctx.lineTo(points[points.length - 1].x, height - padding);
    ctx.fillStyle = gradient;
    ctx.fill();

    // Line
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    points.forEach(p => ctx.lineTo(p.x, p.y));
    ctx.strokeStyle = '#ff7300';
    ctx.lineWidth = 2;
    ctx.stroke();
  },

  renderStat: (canvas, value) => {
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    ctx.fillStyle = '#fff';
    ctx.font = 'bold 24px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(value.toFixed(2), rect.width / 2, rect.height / 2 + 8);
  },

  renderGauge: (canvas, value) => {
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const centerX = rect.width / 2;
    const centerY = rect.height;
    const radius = rect.width / 2 - 10;

    // Background Arc
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, Math.PI, 0);
    ctx.strokeStyle = '#2c323a';
    ctx.lineWidth = 15;
    ctx.stroke();

    // Value Arc
    const percentage = Math.min(Math.max(value / 100, 0), 1); // Asumiendo 0-100 rango
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, Math.PI, Math.PI + percentage * Math.PI);
    ctx.strokeStyle = '#ff7300';
    ctx.lineWidth = 15;
    ctx.stroke();
  }
};
