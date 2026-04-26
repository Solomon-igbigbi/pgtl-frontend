self.onmessage = async function (e) {
  const { file, which } = e.data;
  const text = await file.text();
  const lines = text.split('\n').filter(Boolean).slice(0, 6);
  const rows = lines.map((line) => line.split(',').map((cell) => cell.trim()));
  self.postMessage(rows);
};
