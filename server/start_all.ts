import axios from 'axios';

async function main() {
  console.log('Starting AI processing on all 4 cameras...');
  for (const id of ['CAM-01', 'CAM-02', 'CAM-03', 'CAM-04']) {
    try {
      const res = await axios.post(`http://localhost:5000/api/cameras/${id}/start`);
      console.log(`Started ${id}:`, res.data.status || 'PROCESSING');
    } catch (e: any) {
      console.error(`Failed ${id}:`, e.message);
    }
  }
}
main();
