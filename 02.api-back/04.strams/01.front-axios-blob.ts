import axios from 'axios';

async function loadVideo() {
  try {
    const response = await axios({
      method: 'get',
      url: 'http://localhost:3000/video',
      responseType: 'blob', // Important: Tells axios to handle binary data
      onDownloadProgress: (progressEvent) => {
        const percentage = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        console.log(`Loading: ${percentage}%`);
      }
    });

    // Create a local URL for the blob data
    const videoBlob = response.data;
    const videoUrl = URL.createObjectURL(videoBlob);

    // Assign to your video element
    const videoPlayer = document.getElementById('myVideo');
    videoPlayer.src = videoUrl;
    
  } catch (error) {
    console.error('Error fetching video stream:', error);
  }
}