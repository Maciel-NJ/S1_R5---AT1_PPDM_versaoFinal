import axios from "axios";

const ip = '10.87.169.61'
const port = 8080;
export const baseURL = `http://${ip}:${port}`;

const api = axios.create({
  baseURL,
});
export default api;
