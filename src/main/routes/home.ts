import axios from 'axios';
import { Application } from 'express';

/**
 * Home route - displays an example case from the backend
 */
export default function (app: Application): void {
  app.get('/', async (req, res) => {
    try {
      // Connect to backend API to fetch example case data
      const response = await axios.get('http://localhost:4000/get-example-case');
      res.render('home', { example: response.data });
    } catch (error) {
      // Silently handle errors and render empty home page
      res.render('home', {});
    }
  });
}
