/**
 * Zero-dependency HTML5 Canvas infographic PNG exporter for APDI District & Delimitation cards.
 */
export function downloadInfographicPng(options: {
  filename: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  metrics: Array<{ label: string; value: string }>;
  footer: string;
}) {
  if (typeof document === 'undefined') return;
  const width = 1080;
  const height = 620;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Deep marine backdrop
  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, '#04111d');
  grad.addColorStop(0.6, '#0a1f33');
  grad.addColorStop(1, '#062c2d');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Subtle decorative border
  ctx.strokeStyle = 'rgba(94, 234, 212, 0.35)';
  ctx.lineWidth = 3;
  ctx.strokeRect(24, 24, width - 48, height - 48);

  // Eyebrow
  ctx.fillStyle = '#5eead4';
  ctx.font = 'bold 20px system-ui, -apple-system, sans-serif';
  ctx.fillText(options.eyebrow.toUpperCase(), 60, 82);

  // Main Title
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 46px Georgia, serif';
  ctx.fillText(options.title.slice(0, 42), 60, 145);

  // Subtitle
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '22px system-ui, -apple-system, sans-serif';
  ctx.fillText(options.subtitle.slice(0, 74), 60, 188);

  // Metric Boxes (2x2 or 3x2 grid)
  const cols = Math.min(3, Math.max(1, options.metrics.length));
  const cardW = Math.floor((width - 120 - (cols - 1) * 20) / cols);
  options.metrics.slice(0, 6).forEach((m, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const x = 60 + col * (cardW + 20);
    const y = 230 + row * 145;

    ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.fillRect(x, y, cardW, 120);
    ctx.strokeStyle = 'rgba(94, 234, 212, 0.25)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, y, cardW, 120);

    ctx.fillStyle = '#7dd3fc';
    ctx.font = 'bold 16px system-ui, -apple-system, sans-serif';
    ctx.fillText(m.label.toUpperCase().slice(0, 26), x + 18, y + 36);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 30px system-ui, -apple-system, sans-serif';
    ctx.fillText(m.value.slice(0, 22), x + 18, y + 84);
  });

  // Footer
  ctx.fillStyle = '#94a3b8';
  ctx.font = '17px system-ui, -apple-system, sans-serif';
  ctx.fillText(options.footer, 60, height - 52);

  canvas.toBlob((blob) => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = options.filename;
    a.click();
    URL.revokeObjectURL(url);
  }, 'image/png');
}
