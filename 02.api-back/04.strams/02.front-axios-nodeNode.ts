const axios = require('axios');
const fs = require('fs');

async function downloadFile() {
  const writer = fs.createWriteStream('./downloaded-video.mp4');

  const response = await axios({
    method: 'get',
    url: 'http://localhost:3000/video',
    responseType: 'stream' // Important: Returns a Readable Stream
  });

  // Pipe the incoming axios stream directly to the file system
  response.data.pipe(writer);

  writer.on('finish', () => console.log('Download complete!'));
  writer.on('error', (err) => console.error('Write error:', err));
}