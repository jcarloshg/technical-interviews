import fs from 'fs';
import express from 'express';

const app = express();

app.get('/video', (req, res) => {
  const stream = fs.createReadStream('./large-video.mp4');
  
  // Set headers so the browser knows it's a video
  res.setHeader('Content-Type', 'video/mp4');
  
  // Pipe the source to the response
  stream.pipe(res);
});