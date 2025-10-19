const file = document.getElementById('file');
const canvas = document.getElementById('visualizer');
const ctx = canvas.getContext('2d');
const modeSelect = document.getElementById('mode');
const snapshotBtn = document.getElementById('snapshot');

canvas.width = window.innerWidth * 0.9;
canvas.height = window.innerHeight * 0.6;

let audioCtx, analyser, source, dataArray, bufferLength;
let audio;


file.addEventListener('change', function () {
  const files = this.files;
  if (!files.length) return;

  const audioFile = URL.createObjectURL(files[0]);
  if (audio) audio.pause();

  audio = new Audio();
  audio.src = audioFile;
  audio.crossOrigin = "anonymous";
  audio.load();
  audio.play();

  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }

  analyser = audioCtx.createAnalyser();
  analyser.fftSize = 256;
  bufferLength = analyser.frequencyBinCount;
  dataArray = new Uint8Array(bufferLength);

  source = audioCtx.createMediaElementSource(audio);
  source.connect(analyser);
  analyser.connect(audioCtx.destination);

  visualize();
});


function visualize() {
  requestAnimationFrame(visualize);
  analyser.getByteFrequencyData(dataArray);

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const mode = modeSelect.value;

  if (mode === 'bars') drawBars();
  else if (mode === 'circle') drawCircle();
  else if (mode === 'wave') drawWave();
}


function drawBars() {
  const barWidth = (canvas.width / bufferLength) * 2.5;
  let x = 0;

  for (let i = 0; i < bufferLength; i++) {
    const barHeight = dataArray[i] * 1.5;
    const color = `hsl(${i * 2}, 100%, 50%)`;
    ctx.fillStyle = color;
    ctx.fillRect(x, canvas.height - barHeight, barWidth, barHeight);
    x += barWidth + 1;
  }
}


function drawCircle() {
  const radius = 150;
  const centerX = canvas.width / 2;
  const centerY = canvas.height / 2;

  ctx.beginPath();
  ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
  ctx.strokeStyle = "#444";
  ctx.stroke();

  for (let i = 0; i < bufferLength; i++) {
    const angle = (i / bufferLength) * Math.PI * 2;
    const amp = dataArray[i];
    const x = centerX + Math.cos(angle) * (radius + amp / 2);
    const y = centerY + Math.sin(angle) * (radius + amp / 2);
    ctx.strokeStyle = `hsl(${i * 4}, 100%, 60%)`;
    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.lineTo(x, y);
    ctx.stroke();
  }
}


function drawWave() {
  analyser.getByteTimeDomainData(dataArray);
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#4dff4d';
  ctx.beginPath();

  const sliceWidth = canvas.width / bufferLength;
  let x = 0;
  for (let i = 0; i < bufferLength; i++) {
    const v = dataArray[i] / 128.0;
    const y = v * canvas.height / 2;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
    x += sliceWidth;
  }
  ctx.lineTo(canvas.width, canvas.height / 2);
  ctx.stroke();
}


snapshotBtn.addEventListener('click', () => {
  const image = canvas.toDataURL("image/png");
  const link = document.createElement('a');
  link.href = image;
  link.download = 'beatcanvas_art.png';
  link.click();
});
