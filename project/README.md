# Healthcare Dashboard

This project is a single-page healthcare dashboard built as part of the Coalition Technologies FED Skills Test. It converts an Adobe XD design into a functional web page that fetches and displays patient data from a REST API.

## Features

- **Dynamic Data Rendering**: Fetches patient data from the Coalition Technologies API.
- **Filtered View**: Specifically displays medical information for "Jessica Taylor".
- **Interactive Chart**: Uses Chart.js to visualize blood pressure (systolic and diastolic) over the last 6 months.
- **Responsive Design**: Built using semantic HTML and CSS Grid/Flexbox to ensure a premium look across different screen sizes.
- **Modern UI**: Matches the Adobe XD design with rounded cards, clean typography, and a harmonious color palette.

## Technologies Used

- **HTML5**: Semantic structure.
- **CSS3**: Vanilla CSS for styling (Flexbox, Grid, Custom Properties).
- **JavaScript**: Vanilla JS for API integration and DOM manipulation.
- **Chart.js**: For data visualization.
- **Google Fonts**: 'Inter' font family.

## How to Run

Since this project uses Vanilla JavaScript and no build tools, you can run it by simply opening the `index.html` file in any modern web browser.

1. Navigate to the `project/` directory.
2. Double-click `index.html` or right-click and select "Open with" and choose your browser.

### Alternative (Local Server)

If you prefer to run it using a local development server (which is recommended for handling API requests in some browser environments), you can use `npx`:

```bash
# From the project directory
npx http-server
```

Then open `http://localhost:8080` in your browser.

## Project Structure

```
project/
│── index.html
│── css/
│    └── style.css
│── js/
│    └── app.js
│── assets/
│    └── images/    # Contains icons used in the dashboard
└── README.md
```

## API Integration

The project uses Basic Authentication to fetch data from:
`https://fedskillstest.coalitiontechnologies.workers.dev`

- **Username**: coalition
- **Password**: skills-test

The credentials are Base64 encoded and sent in the `Authorization` header.
