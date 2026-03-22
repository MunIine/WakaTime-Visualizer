# WakaTime Visualizer

An interactive dashboard for visualizing WakaTime coding activity data. This application transforms "Daily Totals" JSON exports into comprehensive charts and analytical reports.

## Project Overview

WakaTime Visualizer is a modern web tool designed for developers to gain deeper insights into their productivity. The application processes data locally within the browser, ensuring complete user data privacy.

## Key Features

- Daily activity visualization using interactive bar charts.
- Programming language distribution analysis via donut charts.
- Statistics for the most time-consuming projects with automatic grouping of minor tasks.
- Calculation of key metrics: total coding time, daily average, and peak sessions.
- Responsive interface with smooth animations.

## Tech Stack

- **Frontend**: React 19, TypeScript
- **Styling**: Tailwind CSS 4
- **Charts**: Recharts
- **Icons**: Lucide React
- **Animations**: Motion (Framer Motion)
- **Build Tool**: Vite 6

## Installation and Setup

### Prerequisites

- Node.js version 18 or higher
- npm or yarn package manager

### Installation Steps

1. Clone the repository:
   ```bash
   git clone https://github.com/your-username/wakatime-visualizer.git
   cd wakatime-visualizer
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

### Development Mode

To start the development server, run:
```bash
npm run dev
```
The application will be available at `http://localhost:3000`.

## Usage

1. Export your "Daily Totals" data from your WakaTime dashboard in JSON format.
2. Open the WakaTime Visualizer application.
3. Click the "IMPORT JSON DATA" button and select the downloaded file.
4. Review the visualized statistics of your work.

---

This project was developed entirely using Artificial Intelligence technologies.
